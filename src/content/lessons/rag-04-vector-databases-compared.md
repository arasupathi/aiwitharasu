---
title: "The vector databases used for RAG, and how to choose one"
description: "The main kinds of vector store, what nine widely used products are and how they differ, a way to estimate memory before you buy anything, and a short set of questions that leads to a sensible choice."
number: 7
stage: 10
date: 2026-12-01
---

You now know what a vector database has to do (lessons 10.3 to 10.6). This lesson looks at the products people actually use for RAG. The aim is to understand **why** each one exists, so that you can judge any product, including ones released after this page was written.

> The product details below were checked against each product's own documentation on **1 December 2026**. This field changes fast. Check the current documentation before you decide.
>
> The facts about each product come from that documentation. The "why people use it" lines and the size guidance are a summary of common practice, not statements from the vendors.

## Five kinds of vector store

Products differ less in their search algorithm, which is nearly always HNSW or IVF, than in **where they run** and **what else they do**.

| Kind | What it is | Good for | Weak at |
|---|---|---|---|
| **Library** | Code you call inside your own program. No server. | Experiments, fixed data sets, building your own system | Everything a database adds: updates by many users, backups, access control |
| **Embedded database** | A database that runs inside your application process and saves to local files | Prototypes, notebooks, desktop and small apps | Many users at once, large scale |
| **Dedicated vector database** | A server built for vector search, run by you | Large collections, heavy filtering, fine control | One more system to operate |
| **Managed service** | A dedicated vector database run for you by the vendor | Small teams, fast start, traffic that goes up and down | Cost at high volume, less control, data leaves your network |
| **Extension to a database you already have** | Vector search added to a general database or search engine | Keeping vectors beside your existing data, with one system to run | Very large collections may need more tuning than a specialist product |

## Nine products

### FAISS

A **library** from Meta's research group, and the origin of many ideas in this field. Its authors state plainly that it is not a database: it runs inside your process and does not provide concurrent writes, sharding or transactions. It offers a very wide choice of indexes (flat, IVF, HNSW, scalar and product quantisation) and can use GPUs.

**Why people use it:** research, benchmarks, and as the search engine inside a larger system they build themselves.

### Chroma

An open-source **embedded** database that also runs as a single server and as a managed cloud service. A `pip install` gives a working local store, and the same code can later point at a server. It uses HNSW and supports dense, sparse and hybrid search, full-text and regular-expression search, and metadata filters.

**Why people use it:** the quickest path from nothing to a working RAG prototype in Python.

### LanceDB

An open-source **embedded** database built on its own column file format, Lance. Its design is **disk-based** from the start: the default index is IVF with product quantisation, with HNSW available inside each IVF partition. It also has a BM25 full-text index and ordinary indexes on metadata columns.

**Why people use it:** collections larger than memory on one machine, and storing vectors next to the original data in one table.

### Qdrant

An open-source **dedicated** vector database written in Rust, also offered as a managed cloud. It indexes dense vectors with HNSW and keeps separate indexes on metadata fields, which it uses to keep filtered search accurate: the filter is applied during the graph walk. It supports scalar, binary and product quantisation, sparse vectors for hybrid search, and several vectors per record.

**Why people use it:** heavy use of filters, and control over memory through quantisation and on-disk storage.

### Weaviate

An open-source **dedicated** vector database, also offered as a managed cloud. Hybrid search (BM25 plus vectors) is a built-in query type. It offers HNSW, a flat index for small collections, a **dynamic** index that starts flat and switches to HNSW when a collection grows, and a newer cluster-based index that keeps most data on disk. Multi-tenancy is a first-class feature.

**Why people use it:** applications with very many tenants, and hybrid search with little setup.

### Milvus

An open-source **dedicated** vector database with a **distributed** design: storage and computing are separate services, and it is built to run on Kubernetes. It comes in three sizes, from a lightweight version for a laptop to a full cluster. It has the widest choice of indexes of the products here, including IVF and HNSW variants, DiskANN and GPU indexes. A managed version is sold by the company behind it.

**Why people use it:** very large collections, up to billions of vectors, by teams able to run a distributed system.

### Pinecone

A **managed service** only: there is nothing to install or operate. Its current architecture is serverless, which means you do not choose machines and you pay for what you store and query. It has indexes for dense vectors and for sparse vectors, supports hybrid search, splits an index into **namespaces** to keep tenants apart, and can create the embeddings for you.

**Why people use it:** a team that wants RAG in production without running a database.

### pgvector

An **extension** that adds a vector type and vector indexes to PostgreSQL. Search is exact by default, and you add an HNSW or IVFFlat index for approximate search. Vectors live in ordinary tables, so they get transactions, backups, joins and SQL filters with everything else. It can be combined with PostgreSQL's full-text search for hybrid search.

Two limits to know. A normal vector column can be indexed up to 2,000 dimensions, and a half-precision column up to 4,000. And with an approximate index the filter is applied after the index is scanned, which is the post-filtering problem from lesson 10.6. Recent versions add **iterative index scans**, which keep scanning until enough rows pass.

**Why people use it:** the application already runs on PostgreSQL, and the collection is small to medium. As a rule of thumb, a few million vectors is comfortable.

### Elasticsearch

A **search engine** with vector search added. It was built for keyword search, so its BM25 side is mature, and it combines keyword search, vector search, filters and aggregations in one engine, with RRF or weighted fusion built in. Dense vectors are indexed with HNSW and are compressed automatically by default.

**Why people use it:** the organisation already runs it for search or logs, or keyword search quality matters as much as vector search.

## The same facts in one table

| Product | Kind | Main indexes | Hybrid search | Runs |
|---|---|---|---|---|
| FAISS | Library | Flat, IVF, HNSW, PQ | No (vectors only) | Inside your program |
| Chroma | Embedded, server, managed | HNSW | Yes | Local, server or cloud |
| LanceDB | Embedded, managed | IVF with PQ, HNSW inside IVF | Yes | Local or cloud |
| Qdrant | Dedicated, managed | HNSW | Yes (sparse vectors) | Self-hosted or cloud |
| Weaviate | Dedicated, managed | HNSW, flat, dynamic | Yes (built in) | Self-hosted or cloud |
| Milvus | Dedicated, distributed | IVF, HNSW, DiskANN, GPU | Yes | Laptop to cluster, or cloud |
| Pinecone | Managed only | Chosen for you | Yes | Vendor's cloud |
| pgvector | Extension to PostgreSQL | HNSW, IVFFlat | With PostgreSQL full-text search | Wherever PostgreSQL runs |
| Elasticsearch | Search engine | HNSW with automatic compression | Yes (built in) | Self-hosted or cloud |

There are others, and several general-purpose databases and cloud platforms now include vector search. The five kinds above still describe them.

## Estimate the memory first

Memory is usually the largest cost, and you can estimate it before choosing anything. A vector needs `dimensions × bytes per number`. An HNSW index adds its links. A rough figure is 4 bytes per link and about 32 links per vector in the bottom layer; real products differ, so treat the result as an estimate.

```python
def memory_gb(vectors, dimensions, bytes_per_number, links=32):
    return vectors * (dimensions * bytes_per_number + links * 4) / 1e9

print(f"{'vectors':>12}{'float32':>10}{'int8':>9}{'1 bit':>9}   (1,024 dimensions, HNSW with 32 links per vector)")
for n in (100_000, 1_000_000, 10_000_000, 100_000_000):
    print(f"{n:>12,}{memory_gb(n, 1024, 4):>8.1f} GB{memory_gb(n, 1024, 1):>6.1f} GB{memory_gb(n, 1024, 1/8):>6.1f} GB")
# Output:
#      vectors   float32     int8    1 bit   (1,024 dimensions, HNSW with 32 links per vector)
#      100,000     0.4 GB   0.1 GB   0.0 GB
#    1,000,000     4.2 GB   1.2 GB   0.3 GB
#   10,000,000    42.2 GB  11.5 GB   2.6 GB
#  100,000,000   422.4 GB 115.2 GB  25.6 GB
```

Read the table by rows. At a hundred thousand vectors, nothing here matters and any product will do. At ten million, the choice between full vectors and one byte per number is the difference between a large server and a modest one. At a hundred million you need quantisation, a disk-based index, several machines, or all three.

To turn documents into a vector count, estimate the chunks: a 300-page manual at about 500 words a page, split into chunks of about 300 words, gives roughly 500 chunks.

## How to choose

Answer these in order. Most decisions are settled by the first two.

1. **How many vectors, now and in two years?** Under about a million, almost anything works, so choose for convenience. Above a hundred million, look at distributed and disk-based designs.
2. **What do you already run?** If your data is in PostgreSQL or a search engine and the collection is modest, adding vectors there avoids a second system and keeps filters and joins simple.
3. **Who will operate it?** With no one to run servers, use a managed service or an embedded database. Check where the data may legally be stored.
4. **How selective are your filters, and how many tenants?** If every query is limited to one customer among thousands, test filtered search and multi-tenancy first.
5. **Do exact terms matter?** Codes, names and part numbers need hybrid search. Check that it is built in and how results are fused.
6. **How fresh must the data be?** Some indexes absorb constant inserts and deletes well, and others want periodic rebuilds.

Then **test with your own data**. Published benchmarks use other people's vectors, filters and hardware. Load a sample, write 50 real questions with known answers, and measure recall@k and response time with your filters switched on.

A sensible path for most projects: start with exact search or an embedded store, move to the extension of the database you already run, and move to a dedicated or managed vector database only when measurements show you need one.

## Key takeaways

- Vector stores come in five kinds: **library, embedded, dedicated, managed, and extension**. The kind matters more than the algorithm.
- Nearly all use **HNSW or IVF**. They differ in filtering, hybrid search, compression, scale and who operates them.
- **Estimate memory** from vector count, dimensions and bytes per number before comparing products.
- Size, existing systems and who runs it settle most choices.
- **Measure on your own data**, with your own filters.

## Try it yourself

1. Change the dimensions in the code from 1,024 to 3,072. At what vector count does the float32 column pass 100 GB?
2. You have 40,000 support articles of about 600 words each, split into 300-word chunks. Estimate the vector count and the memory at float32.
3. Pick two products from the table and write one sentence on when you would choose each.
