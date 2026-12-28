---
title: "The Journey of an HTTP Request: From Browser to Database"
slug: the-journey-of-an-http-request
category: engineering
summary: "Follow a single request through DNS, the web server and the database."
excerpt: "Follow one request through networking, Kubernetes, Java concurrency, connection pools and MySQL, and see where a production system actually waits."
publishedDate: 2026-12-05T12:55:00.000Z
tags:
  - Java
  - Spring Boot
  - Kubernetes
  - MySQL
  - System Design
thumbnail: /images/covers/the-journey-of-an-http-request.webp
cover: /images/covers/the-journey-of-an-http-request-cover.webp
draft: false
---

*Follow one request through networking, Kubernetes, Java concurrency, connection pools and MySQL, and see where a production system actually waits.*

A REST endpoint can fit into a few lines of Java. The machinery behind it cannot. A production request competes for connections, CPU time, execution slots, database sessions and storage. Knowing where it waits is usually more useful than knowing how many threads a service has.

This article follows a fictional identity-verification service. The reference stack is Java 25 LTS, Spring Boot 4, Tomcat 11, Spring MVC, Hibernate over JDBC, HikariCP, Kubernetes and MySQL 8.4 LTS. Four application Pods share one MySQL primary that holds a `kyc` schema; an alternative database topology comes later. Every capacity and timing figure is an illustrative assumption, not a measurement, a benchmark or a recommended default.

## 1. One request, many boundaries

A browser asks for the status of a verification. Assume the caller is already authenticated. The request below uses HTTP/1.1 syntax for readability; HTTP/2 and HTTP/3 carry the same semantics in binary frames.

```http
GET /api/v1/verifications/123 HTTP/1.1
Host: api.example.com
Authorization: Bearer <token>
Accept: application/json
```

![A browser request passes through an edge proxy and a gateway to one of four application Pods; all four Pods keep connection pools to one MySQL primary.](/images/articles/the-journey-of-an-http-request/01-request-journey.svg "Figure 1. One possible production path. Orange marks the selected request; grey Pods are other eligible backends.")

A request is not broadcast to every replica. One eligible backend normally handles one attempt; retries and explicit fan-out change that. DNS, TLS termination, caching, load balancing and gateway policy depend on the deployed infrastructure, and none of them has to be a separate box. A response that contains personal data must not be stored by shared caches.

## 2. Browser, DNS and transport

A frontend event calls `fetch`. If the browser has no usable cached answer, it resolves the hostname. DNS returns records; it never forwards the HTTP request.

For HTTP/1.1 or HTTP/2 over a new connection, the browser then opens a TCP connection and negotiates TLS, using ALPN to agree on the protocol. HTTP/3 runs over QUIC, which uses UDP and integrates the TLS 1.3 handshake into its own. Browsers usually learn that an origin offers HTTP/3 from an `Alt-Svc` header or a DNS `HTTPS` record, so the first connection to an origin is often still TCP.

Existing connections are reused, and HTTP/2 and HTTP/3 multiplex many streams over one connection. A connection is therefore not a request, and neither is a Java thread.

![DNS resolution is a separate lookup. The browser then opens a connection to the edge proxy, which uses its own upstream connection.](/images/articles/the-journey-of-an-http-request/02-network.svg "Figure 2. A new-connection example. A reused connection skips both the lookup and the handshakes.")

An edge proxy may terminate TLS, apply firewall or rate-limit rules, and open or reuse a separate upstream connection, which may be encrypted again. The protocol on one hop need not match the next. Forwarded client information such as `X-Forwarded-For` should be trusted only when it comes from proxies you control. A gateway can check authentication, but the service still has to authorize access to the specific resource. Cross-origin browser requests may also trigger a CORS preflight.

## 3. Kubernetes: control plane versus data plane

A Deployment declares four replicas. Controllers reconcile that desired state, the scheduler places Pods on nodes, and each node's kubelet starts containers through the container runtime. None of this sits on the request path.

![Control-plane objects write configuration that the data plane reads; request traffic flows from the client through the gateway data plane to a ready Pod.](/images/articles/the-journey-of-an-http-request/03-kubernetes.svg "Figure 3. Dashed lines are configuration and state; the solid orange line is request traffic.")

A Service gives the Pods a stable name and virtual IP, and EndpointSlices list its current backends. An endpoint is marked `ready` when its Pod is ready and not terminating. A Gateway API or Ingress controller turns routing objects into data-plane configuration; depending on the implementation, it forwards to the Service virtual IP or directly to the Pod addresses from the EndpointSlices. The Kubernetes project now recommends Gateway API over Ingress. Ingress remains generally available, but its API is frozen.

Inside the cluster, kube-proxy or an eBPF replacement implements Service forwarding, the CNI plugin provides Pod networking, and CoreDNS commonly resolves Service names. Network policies and service-mesh sidecars may add enforcement or hops. None of these is guaranteed to exist in every cluster.

Readiness controls whether a Pod receives new traffic; liveness can restart a container; startup probes protect slow initialization. When a Pod is deleted, two processes start at the same time and progress independently. The control plane marks the Pod's endpoint as terminating, and that change reaches gateways and nodes asynchronously. On the node, the kubelet runs any `preStop` hook and, during a normal graceful termination, sends `SIGTERM` only after the hook has finished. Neither side waits for the other, so nothing guarantees that every router has stopped sending new requests before the application receives `SIGTERM`. A short `preStop` delay is a common way to give routing time to catch up. Spring Boot enables graceful shutdown by default: Tomcat stops accepting new requests, and in-flight requests may finish within `spring.lifecycle.timeout-per-shutdown-phase` (30 seconds by default). That timeout applies to each shutdown phase, not to the whole application shutdown. The Pod's `terminationGracePeriodSeconds` (also 30 seconds by default) has to cover the `preStop` delay plus the total application shutdown time, with headroom; when it expires, any remaining processes are killed. Traffic is also not guaranteed to split 25% per Pod; connection reuse, balancing algorithms, topology and affinity all skew it.

## 4. The selected Pod: kernel, JVM and Tomcat

Containers share the node's kernel. Namespaces isolate each container's view of resources, and cgroups account for and limit their consumption. An incoming packet passes through the node's network stack into a socket owned by the JVM.

![Packets reach a Linux socket; Tomcat's acceptor and poller hand ready connections to an executor, whose thread runs the servlet filters, DispatcherServlet and application code.](/images/articles/the-journey-of-an-http-request/04-tomcat.svg "Figure 4. Conceptual Tomcat NIO path for one synchronous request, not a literal call stack.")

Tomcat's NIO connector separates three jobs. The acceptor accepts new connections, the poller watches open connections for readable data, and the executor runs request processing. An idle keep-alive connection therefore needs no thread of its own, while a synchronous servlet request holds an execution thread from start to finish, including while it waits.

An example of traditional platform-thread configuration (illustrative, not a recommendation):

```yaml
server:
  tomcat:
    threads:
      max: 200
      min-spare: 10
    max-connections: 8192
    accept-count: 100
```

`threads.max` caps Tomcat's internal executor. When that executor is busy, new work waits in its task queue, which is unbounded by default (`server.tomcat.threads.max-queue-capacity`). `max-connections` caps the connections Tomcat accepts and processes. `accept-count` is the operating-system backlog used only once `max-connections` has been reached, and the OS may ignore the requested size. Spring Boot's property description still phrases it in terms of busy threads; Tomcat 11's own documentation ties it to the connection limit. Either way it is not an HTTP request queue.

A Pod with a two-CPU limit can hold hundreds of threads, but only two CPUs' worth of execution is available over time. CPU requests drive scheduling; CPU limits are enforced as a quota, and exceeding it causes throttling. When a CPU limit is set, the JVM derives its available-processor count from it; without one, it sees the node's CPUs. That count sizes garbage-collector threads and the virtual-thread scheduler. Heap is only part of container memory: thread stacks, direct buffers, metaspace and other native allocations count too, and a container that exceeds its memory limit is killed.

## 5. Platform threads, virtual threads and reactive I/O

![A platform thread stays occupied while waiting for I/O. A virtual thread unmounts during a supported wait, freeing its carrier for other work.](/images/articles/the-journey-of-an-http-request/05-threads.svg "Figure 5. Waiting is not the same as consuming CPU.")

A platform thread is a thin wrapper around an OS thread. In synchronous Spring MVC, the same thread normally runs filters, controller, service and repository unless the code introduces an asynchronous boundary. While it waits for JDBC or a lock it uses little CPU, but it stays occupied.

Virtual threads became a final feature in Java 21 through JEP 444. They run on a small pool of carrier platform threads whose size defaults to the number of available processors. Most blocking operations in the JDK unmount the virtual thread and free its carrier. A few cannot: many file-system operations, for example, temporarily capture the carrier, and the scheduler compensates by adding carriers.

Before Java 24, blocking inside a `synchronized` block also pinned the carrier. JEP 491, delivered in Java 24 and therefore included in Java 25, removed that limitation for `synchronized` and `Object.wait()`. In Java 25, pinning remains when there is a native frame on the stack, such as native code that calls back into Java and blocks, when blocking while loading a class or inside a class initializer, and when waiting for another thread to initialize a class. JDK 26 unmounts the virtual thread in most cases of that last wait, but this article stays on Java 25 LTS.

```yaml
spring:
  threads:
    virtual:
      enabled: true
```

With this property, Spring Boot gives Tomcat a virtual-thread executor that starts one virtual thread per task. `server.tomcat.threads.max` and `min-spare` then have no effect, so the 200-thread cap disappears; `max-connections` and everything downstream remain. Virtual threads are meant to be created per task, not pooled. They make waiting cheaper; they do not make SQL faster or reduce CPU or connection demand. Limit concurrency against scarce resources explicitly, with semaphores, bulkheads, bounded pools and deadlines.

Spring WebFlux with non-blocking clients and R2DBC is a different execution model. Running blocking JDBC on its event loop defeats the design unless the blocking calls are moved to a separate scheduler. Choose a model from measured workloads and operational cost.

## 6. Spring MVC and the transaction boundary

The servlet filter chain handles concerns such as security and request correlation. `DispatcherServlet` selects a handler, then binds and validates arguments. Controller, service and repository are ordinary method calls on the same thread. In Spring's default proxy mode, a transaction interceptor wraps calls that enter a `@Transactional` bean through its proxy; a method calling another method on the same object bypasses the proxy and gets no new transaction.

The following service method is a fragment, not a complete program. The repository query scopes access to the owner, and the owner identity must come from verified authentication, not from a request parameter.

```java
@Transactional(readOnly = true)
public VerificationResponse findById(long id, long authorizedOwnerId) {
    var verification = repository
        .findByIdAndOwnerId(id, authorizedOwnerId)
        .orElseThrow(VerificationNotFoundException::new);
    return new VerificationResponse(
        verification.getId(), verification.getStatus());
}
```

Hibernate keeps a persistence context, generates SQL and executes it through JDBC. `readOnly = true` is an optimization hint: Spring passes it to Hibernate and the JDBC driver. It is not an authorization mechanism.

With Spring's JPA transaction manager, the JDBC connection is normally acquired when the transaction begins and returned when it commits or rolls back. Mapping to a DTO inside the transaction and setting `spring.jpa.open-in-view: false` keeps that boundary visible. Spring Boot still enables open-in-view by default, which keeps the persistence context open for the whole request and allows lazy loading during serialization.

## 7. HikariCP: the second pool

```yaml
spring:
  datasource:
    url: jdbc:mysql://mysql.example.internal:3306/kyc
    hikari:
      maximum-pool-size: 20
      connection-timeout: 1000
  jpa:
    open-in-view: false
```

The hostname is fictional, and credentials and TLS settings belong in deployment configuration. The values illustrate capacity, not a tuning recipe.

![Six requests compete for three pooled JDBC connections; three borrow one and three wait. Each connection is a session on the MySQL server.](/images/articles/the-journey-of-an-http-request/06-pools.svg "Figure 6. A simplified snapshot inside one Pod: six requests, three connections.")

HikariCP keeps physical database sessions open and lends them out. A caller borrows an idle connection or waits for one to be returned or created; after `connection-timeout` the borrow fails. That timeout bounds waiting for a connection, not SQL execution. Calling `close()` on a pooled connection returns it to the pool. Long transactions, remote calls inside a transaction and nested acquisitions all increase how long connections stay borrowed.

Each Pod has its own pool, and an idle connection in Pod A cannot serve Pod B. HikariCP's `minimumIdle` defaults to the maximum pool size, so by default each pool behaves as a fixed-size pool. Four Pods with twenty connections each therefore usually hold eighty open MySQL sessions, busy or not. Open sessions are not active queries.

## 8. Scaling and the shared database budget

![Configured connections grow with replica count. Four Pods fit within a 100-connection application budget; six, eight and twelve Pods exceed it, and eight or more also exceed the 150-connection server limit.](/images/articles/the-journey-of-an-http-request/07-scaling.svg "Figure 7. Hypothetical budget: 150 server connections, of which 100 are left for this application.")

MySQL's `max_connections` caps ordinary client connections for the whole server. MySQL permits one extra connection for accounts with the `CONNECTION_ADMIN` privilege, and an optional administrative interface is handled separately. A schema is a namespace on that server, not a separate allocation of CPU, memory or I/O; every schema shares them. Budget per database endpoint, and include other services, batch jobs, migrations, failover concentration, rollouts and operational headroom.

Assume a server with 150 connection slots. Reserving 30 for other clients and 20 for headroom leaves 100 for this application: at 20 per Pod, five Pods at most. A Deployment's default `maxSurge` is 25%, rounded up, so a four-replica rollout can briefly run five Pods, which exactly fills the budget. A Pod that is still shutting down may hold its pool past that count, so a real budget needs more slack. Eight replicas need 160 connections and do not fit at all. None of this says whether MySQL can execute 100 concurrent queries efficiently.

A Horizontal Pod Autoscaler typically scales on CPU utilization measured against the Pods' CPU requests, or on custom metrics. A database-bound service can show low CPU and high latency at the same time. Adding Pods then adds connections and concurrency to the actual bottleneck. Measure capacity; do not infer it from `max_connections`.

## 9. Inside MySQL and InnoDB

The driver sends the statement over the session. MySQL Connector/J emulates prepared statements on the client by default (`useServerPrepStmts=false`): it substitutes escaped parameters and sends ordinary SQL text. With `useServerPrepStmts=true`, the driver asks the server to prepare the statement, and an open prepared statement can then be executed repeatedly with new parameters without being parsed again; no cache is involved. Preparation and caching are separate concerns. Frameworks such as Hibernate usually close a statement after use and create it again for the next call. Reuse across those calls then depends on Connector/J's statement cache (`cachePrepStmts`, off by default), on whether the statement is eligible for it (`prepStmtCacheSqlLimit`), on the cache's capacity (`prepStmtCacheSize`), and on running over the same physical connection, because a server-side statement belongs to one session. Enabling both properties makes reuse possible, not guaranteed, and whether it improves performance is a matter for measurement. The server checks privileges, the optimizer chooses an access path and the storage engine reads the rows.

```sql
SELECT id, status
FROM kyc.verification
WHERE id = ? AND owner_id = ?;
```

![The optimizer chooses a plan, the clustered index is traversed page by page through the buffer pool, a miss reads the page from storage, and the matching row is returned.](/images/articles/the-journey-of-an-http-request/08-innodb.svg "Figure 8. A conceptual primary-key lookup. Actual access paths depend on the execution plan.")

InnoDB stores rows in the clustered index, which is the primary key's B-tree. A secondary index stores the primary key, so a non-covering secondary lookup needs a second traversal of the clustered index. Here, `id` is the primary key, so one traversal finds at most one row; the `owner_id` predicate still filters it. The optimizer picks an access path from available indexes and statistics. Check real plans and rows examined rather than assuming an index is used, and remember that `EXPLAIN ANALYZE` actually executes the statement.

Every page the traversal touches is read through the buffer pool. A hit avoids storage I/O; a miss reads the page from disk first. The buffer pool caches pages, not query results. Tomcat's executor, HikariCP and the buffer pool solve three different problems. MySQL Community runs one thread per connection; MySQL Enterprise offers a thread pool plugin, so do not assume a particular server threading model.

## 10. Writes, isolation and durability

For a POST, the service may persist an entity and commit before responding. Hibernate usually defers SQL until flush, which happens at commit or before a query that needs the pending changes; with `IDENTITY` key generation the insert runs immediately to obtain the key. Either way, calling `save` does not commit anything.

![A write changes pages in the buffer pool and records undo and redo. At commit the redo log is flushed according to configuration, and only then is the response sent; dirty pages reach their data files later.](/images/articles/the-journey-of-an-http-request/09-transaction.svg "Figure 9. Conceptual transaction lifecycle, not exact internal ordering.")

InnoDB uses MVCC for consistent reads; what a statement sees depends on the isolation level and on whether it is a locking read. Undo records support rollback and older row versions; the redo log supports crash recovery. With binary logging enabled, commit is coordinated between InnoDB and the binary log. Durability depends on `innodb_flush_log_at_trx_commit` and `sync_binlog` (both 1 by default) and on the storage stack honouring flushes. Dirty data pages are written back later; commit does not wait for them.

A long transaction holds locks and a connection for longer than expected, so avoid slow remote calls inside one unless the consistency trade-off is deliberate. If the network fails around commit, the client cannot know whether the write succeeded. Retrying blindly can duplicate the effect; use an idempotency key enforced by a unique constraint in the same transaction.

## 11. Four database instances are a different topology

![An optional topology: the application writes to a primary, which replicates to three replicas; routing may send selected reads to a replica.](/images/articles/the-journey-of-an-http-request/10-replication.svg "Figure 10. Alternative topology, separate from the single-primary baseline.")

A primary accepts writes and reads. Replicas apply its changes and can serve reads where routing allows. HikariCP does not inspect SQL or choose a replica; read/write separation needs a database proxy, driver support or separate datasources. Each extra datasource has its own pool and its own connection budget.

Asynchronous replication can return stale data: a POST committed on the primary followed by a GET routed to a replica may not find the new record. Semisynchronous replication makes the primary wait until at least one replica has received and logged the transaction, not until a replica has applied it, so a replica read can still be stale. Use the primary for reads that must see recent writes, or a routing mechanism with explicit consistency guarantees. Failover requires reconnecting and resolving in-doubt transactions, and replication is not a backup.

## 12. Throughput, queueing and failure amplification

![The idealized connection-bound rate for 80 connections falls from 800 to 400 to 200 requests per second as average holding time grows from 100 to 200 to 400 milliseconds.](/images/articles/the-journey-of-an-http-request/11-throughput.svg "Figure 11. Idealized upper bound for 80 connections. Not a benchmark.")

Little's Law relates long-run averages in a stable system: L = λW, where L is the average number of items in the system, λ the throughput and W the average time each spends there. Apply it to the connections: if 80 connections are always busy and each request holds one for 100 ms on average, the connection-bound rate is 80 / 0.1 = 800 requests per second. At 400 ms it is 80 / 0.4 = 200. This assumes balanced traffic, every request needing a connection, and a database that sustains 80 concurrent queries without slowing down. The holding time excludes the wait to acquire the connection; with several acquisitions per request, use the total connection-seconds per request. Other bottlenecks usually lower the real figure.

Now assume 1,000 requests arrive at once, spread perfectly over four Pods, each with a 200-thread executor. At most 800 requests run on executor threads. With default settings the other 200 are not refused at this point: their connections are well below `max-connections`, so Tomcat can accept them, and their requests wait in its executor queue, which is unbounded by default. Kernel buffers, proxy limits and client timeouts can still drop or fail some of them. Of the 800 running requests, at most 80 hold a database connection and up to 720 wait in HikariCP. With the one-second `connection-timeout` from section 7, a waiting request fails if it cannot borrow a connection within that second. How many fail depends on holding times and on how quickly new requests keep arriving, so this model does not predict a number; it shows only that the pool turns excess waiting into errors once the timeout expires. With virtual threads all 1,000 would run at once, and 920 would wait for a connection under the same limit. Virtual threads move the queue; they do not enlarge the database budget. Real arrivals overlap and drain continuously, so this snapshot is only a model.

When SQL slows down, connections stay borrowed longer, borrowers queue, and retries from upstream add load to a saturated system. Combine admission limits, bounded queues, a connection timeout, SQL, lock and network timeouts, an end-to-end deadline, and a small number of retries with backoff and jitter. A gateway timeout does not cancel work already running downstream. Circuit breakers protect callers from failing dependencies, and bulkheads keep one workload from exhausting capacity shared with others.

## 13. After the HTTP request: Kafka and asynchronous work

A verification may involve an external provider and need not finish within the initial request. One design writes the verification record and an outbox row in the same local transaction. After commit, a relay or a change-data-capture connector publishes the event to Kafka, and a consumer performs the next step. `201 Created` says the record exists, not that verification has finished; `202 Accepted` fits an operation that is still pending.

The outbox guarantees that an event is published at least once, not exactly once. Consumers need idempotent effects and a deliberate offset-commit strategy. In a consumer group (unlike a share group), partition count limits parallelism, and per-key ordering holds only within a partition. Kafka's share groups, production-ready since Kafka 4.2, let consumers share partitions, but give up per-partition ordering. Kafka transactions provide exactly-once processing between Kafka topics; they do not extend to side effects in an external database.

## 14. Returning and observing the response

JDBC returns the row, Hibernate maps it, and the service builds the DTO and commits, returning the connection to the pool. With open-in-view disabled, serialization cannot trigger lazy loading. Jackson writes the JSON, Tomcat writes the response, and the bytes travel back through the proxies, whose connections usually stay open for reuse. The browser renders the new state.

```json
{"id": 123, "status": "APPROVED"}
```

![A synthetic 500-millisecond trace: gateway, application and service spans nest inside the end-to-end span, and connection acquisition, SQL execution and serialization nest inside them.](/images/articles/the-journey-of-an-http-request/12-trace.svg "Figure 12. Synthetic nested spans. Child durations overlap their parents and are not additive.")

W3C Trace Context propagates a trace across services in the `traceparent` header, and OpenTelemetry creates and exports the spans. Metrics show trends, traces show where time went in one request, and logs supply context. Connection acquisition is not SQL time and often needs its own instrumentation; HikariCP publishes acquisition-time metrics. Never put credentials, identity documents, tokens or personal identifiers in telemetry.

| Symptom | Evidence to inspect |
|---|---|
| High latency, low application CPU | Pending connection borrows, downstream spans, lock waits |
| Busy platform threads | Thread dumps, executor metrics, request concurrency |
| High CPU or throttling | Container CPU limit and throttling counters, JVM profiling |
| Exhausted pool | Acquisition time, active and idle connections, transaction length |
| Slow SQL | Execution plans, rows examined, locks, storage latency |
| Restarts | OOM kills, JVM and native memory, probe failures |
| Kafka backlog | Consumer lag, processing time, partition assignment |

Track p50, p95 and p99 latency alongside throughput and error rate. Load-test with representative traffic and compare before and after under the same conditions. Averages hide tails, and a single trace is an example, not a sample.

## Conclusion

A REST request is a distributed operation across network, execution and storage boundaries. Four application replicas do not mean four database servers. More threads do not create more CPU. More connections do not guarantee more useful database work. Virtual threads make waiting cheap, but they do not remove the need for backpressure.

The useful question is not how many requests the application can accept, but how much useful work the whole system can sustain within its latency, reliability and resource limits.

## References

- HTTP and transport: [RFC 9110 HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110), [RFC 9113 HTTP/2](https://www.rfc-editor.org/rfc/rfc9113), [RFC 9114 HTTP/3](https://www.rfc-editor.org/rfc/rfc9114), [RFC 9000 QUIC](https://www.rfc-editor.org/rfc/rfc9000), [RFC 8446 TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446), [RFC 9460 SVCB and HTTPS records](https://www.rfc-editor.org/rfc/rfc9460)
- Kubernetes: [Services](https://kubernetes.io/docs/concepts/services-networking/service/), [EndpointSlices](https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/), [Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/), [Gateway API](https://gateway-api.sigs.k8s.io/), [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [Pod termination](https://kubernetes.io/docs/concepts/workloads/pods/pod-termination/), [Horizontal Pod Autoscaling](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)
- [Tomcat 11 HTTP Connector](https://tomcat.apache.org/tomcat-11.0-doc/config/http.html)
- Java: [JEP 444 Virtual Threads](https://openjdk.org/jeps/444), [JEP 491 Synchronize Virtual Threads without Pinning](https://openjdk.org/jeps/491), [JDK 26 release notes](https://www.oracle.com/java/technologies/javase/26-relnote-issues.html)
- Spring: [Spring Boot virtual threads](https://docs.spring.io/spring-boot/4.0/reference/features/spring-application.html), [application properties](https://docs.spring.io/spring-boot/4.0/appendix/application-properties/index.html), [graceful shutdown](https://docs.spring.io/spring-boot/4.0/reference/web/graceful-shutdown.html), [Using @Transactional](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)
- [HikariCP](https://github.com/brettwooldridge/HikariCP)
- MySQL 8.4: [Connection interfaces](https://dev.mysql.com/doc/refman/8.4/en/connection-interfaces.html), [InnoDB buffer pool](https://dev.mysql.com/doc/refman/8.4/en/innodb-buffer-pool.html), [InnoDB system variables](https://dev.mysql.com/doc/refman/8.4/en/innodb-parameters.html), [Semisynchronous replication](https://dev.mysql.com/doc/refman/8.4/en/replication-semisync.html), [Connector/J prepared statement properties](https://dev.mysql.com/doc/connector-j/en/connector-j-connp-props-prepared-statements.html), [Connector/J performance extensions](https://dev.mysql.com/doc/connector-j/en/connector-j-connp-props-performance-extensions.html)
- Messaging and tracing: [Apache Kafka documentation](https://kafka.apache.org/documentation/), [W3C Trace Context](https://www.w3.org/TR/trace-context/), [OpenTelemetry](https://opentelemetry.io/docs/)
