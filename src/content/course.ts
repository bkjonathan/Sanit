import type { SectionRef } from "@/lib/content/schema";

/**
 * Course map: sections and lesson order. Section titles live in the
 * dictionaries (`course.sections`); lesson titles here are used until a
 * lesson has a content file. Burmese titles are drafts for the owner to edit.
 */
export const sectionIds = [
  "foundations",
  "scaling",
  "data-storage",
  "communication",
  "reliability",
  "architecture",
  "security",
  "shipping",
  "whole-systems",
] as const;

export type SectionId = (typeof sectionIds)[number];

const lesson = (slug: string, en: string, my: string) => ({
  slug,
  title: { en, my },
});

export const course: (SectionRef & { id: SectionId })[] = [
  {
    id: "foundations",
    lessons: [
      lesson(
        "request-journey",
        "How a Request Travels",
        "Request တစ်ခု ဘယ်လို သွားလဲ",
      ),
      lesson(
        "latency-throughput",
        "Latency & Throughput",
        "Latency နဲ့ Throughput",
      ),
      lesson("napkin-math", "Napkin Math", "Napkin Math — အကြမ်းဖျင်း တွက်နည်း"),
    ],
  },
  {
    id: "scaling",
    lessons: [
      lesson(
        "vertical-horizontal",
        "Vertical vs Horizontal",
        "Vertical နဲ့ Horizontal",
      ),
      lesson("load-balancing", "Load Balancing", "Load Balancing"),
      lesson(
        "stateless-services",
        "Stateless Services",
        "Stateless Service များ",
      ),
      lesson("caching", "Caching", "Caching"),
      lesson("content-delivery", "Content Delivery", "Content Delivery (CDN)"),
    ],
  },
  {
    id: "data-storage",
    lessons: [
      lesson("sql-nosql", "SQL vs NoSQL", "SQL နဲ့ NoSQL"),
      lesson("indexes", "Indexes", "Index များ"),
      lesson("storage-engines", "Storage Engines", "Storage Engine များ"),
      lesson("replication", "Replication", "Replication"),
      lesson("sharding", "Sharding", "Sharding"),
      lesson("consistent-hashing", "Consistent Hashing", "Consistent Hashing"),
      lesson(
        "unique-ids",
        "Unique IDs at Scale",
        "Scale ကြီးမှာ Unique ID ထုတ်ခြင်း",
      ),
      lesson("cap-consistency", "CAP & Consistency", "CAP နဲ့ Consistency"),
      lesson(
        "consensus-leaders",
        "Consensus & Leaders",
        "Consensus နဲ့ Leader ရွေးခြင်း",
      ),
      lesson(
        "transactions-isolation",
        "Transactions & Isolation",
        "Transaction နဲ့ Isolation",
      ),
      lesson("files-media", "Files & Media", "File နဲ့ Media"),
    ],
  },
  {
    id: "communication",
    lessons: [
      lesson("rest-rpc-graphql", "REST, RPC & GraphQL", "REST, RPC နဲ့ GraphQL"),
      lesson("message-queues", "Message Queues", "Message Queue များ"),
      lesson("pub-sub-events", "Pub/Sub & Events", "Pub/Sub နဲ့ Event များ"),
      lesson("real-time", "Real-time Updates", "Real-time Update များ"),
    ],
  },
  {
    id: "reliability",
    lessons: [
      lesson(
        "redundancy-failover",
        "Redundancy & Failover",
        "Redundancy နဲ့ Failover",
      ),
      lesson("rate-limiting", "Rate Limiting", "Rate Limiting"),
      lesson("timeouts-retries", "Timeouts & Retries", "Timeout နဲ့ Retry"),
      lesson("observability", "Observability", "Observability"),
    ],
  },
  {
    id: "architecture",
    lessons: [
      lesson(
        "monolith-microservices",
        "Monolith vs Microservices",
        "Monolith နဲ့ Microservice",
      ),
      lesson("service-discovery", "Service Discovery", "Service Discovery"),
      lesson(
        "sagas",
        "Sagas & Distributed Tx",
        "Saga နဲ့ Distributed Transaction",
      ),
      lesson(
        "batch-stream",
        "Batch & Stream Processing",
        "Batch နဲ့ Stream Processing",
      ),
    ],
  },
  {
    id: "security",
    lessons: [
      lesson(
        "authentication",
        "Authentication",
        "Authentication — ဘယ်သူလဲ စစ်ခြင်း",
      ),
      lesson("authorization", "Authorization", "Authorization — ဘာလုပ်ခွင့်ရှိလဲ"),
      lesson(
        "encryption-secrets",
        "Encryption & Secrets",
        "Encryption နဲ့ Secret များ",
      ),
    ],
  },
  {
    id: "shipping",
    lessons: [
      lesson("testing", "Testing", "Testing"),
      lesson("ci-cd", "CI/CD & Deployments", "CI/CD နဲ့ Deployment"),
    ],
  },
  {
    id: "whole-systems",
    lessons: [
      lesson("hld-lld", "HLD & LLD", "HLD နဲ့ LLD"),
      lesson(
        "url-shortener",
        "Design a URL Shortener",
        "URL Shortener ဒီဇိုင်းဆွဲမယ်",
      ),
      lesson("news-feed", "Design a News Feed", "News Feed ဒီဇိုင်းဆွဲမယ်"),
      lesson("chat-system", "Design a Chat System", "Chat System ဒီဇိုင်းဆွဲမယ်"),
    ],
  },
];
