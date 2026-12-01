/**
 * Every lesson file, keyed by its path under src/content/lessons/ without
 * the extension ("<section>/<slug>"). Add new lessons here; a unit test
 * fails if a file in this folder is missing from the list.
 */

import batchStream from "./architecture/batch-stream";
import monolithMicroservices from "./architecture/monolith-microservices";
import sagas from "./architecture/sagas";
import serviceDiscovery from "./architecture/service-discovery";
import messageQueues from "./communication/message-queues";
import pubSubEvents from "./communication/pub-sub-events";
import realTime from "./communication/real-time";
import restRpcGraphql from "./communication/rest-rpc-graphql";
import capConsistency from "./data-storage/cap-consistency";
import consensusLeaders from "./data-storage/consensus-leaders";
import consistentHashing from "./data-storage/consistent-hashing";
import filesMedia from "./data-storage/files-media";
import indexes from "./data-storage/indexes";
import replication from "./data-storage/replication";
import sharding from "./data-storage/sharding";
import sqlNosql from "./data-storage/sql-nosql";
import storageEngines from "./data-storage/storage-engines";
import transactionsIsolation from "./data-storage/transactions-isolation";
import uniqueIds from "./data-storage/unique-ids";
import latencyThroughput from "./foundations/latency-throughput";
import napkinMath from "./foundations/napkin-math";
import requestJourney from "./foundations/request-journey";
import observability from "./reliability/observability";
import rateLimiting from "./reliability/rate-limiting";
import redundancyFailover from "./reliability/redundancy-failover";
import timeoutsRetries from "./reliability/timeouts-retries";
import caching from "./scaling/caching";
import contentDelivery from "./scaling/content-delivery";
import loadBalancing from "./scaling/load-balancing";
import statelessServices from "./scaling/stateless-services";
import verticalHorizontal from "./scaling/vertical-horizontal";
import authentication from "./security/authentication";
import authorization from "./security/authorization";
import encryptionSecrets from "./security/encryption-secrets";
import ciCd from "./shipping/ci-cd";
import testing from "./shipping/testing";
import chatSystem from "./whole-systems/chat-system";
import hldLld from "./whole-systems/hld-lld";
import newsFeed from "./whole-systems/news-feed";
import urlShortener from "./whole-systems/url-shortener";

export const lessonFiles: Record<string, unknown> = {
  "foundations/request-journey": requestJourney,
  "foundations/latency-throughput": latencyThroughput,
  "foundations/napkin-math": napkinMath,
  "scaling/vertical-horizontal": verticalHorizontal,
  "scaling/load-balancing": loadBalancing,
  "scaling/stateless-services": statelessServices,
  "scaling/caching": caching,
  "scaling/content-delivery": contentDelivery,
  "data-storage/sql-nosql": sqlNosql,
  "data-storage/indexes": indexes,
  "data-storage/storage-engines": storageEngines,
  "data-storage/replication": replication,
  "data-storage/sharding": sharding,
  "data-storage/consistent-hashing": consistentHashing,
  "data-storage/unique-ids": uniqueIds,
  "data-storage/cap-consistency": capConsistency,
  "data-storage/consensus-leaders": consensusLeaders,
  "data-storage/transactions-isolation": transactionsIsolation,
  "data-storage/files-media": filesMedia,
  "communication/rest-rpc-graphql": restRpcGraphql,
  "communication/message-queues": messageQueues,
  "communication/pub-sub-events": pubSubEvents,
  "communication/real-time": realTime,
  "reliability/redundancy-failover": redundancyFailover,
  "reliability/rate-limiting": rateLimiting,
  "reliability/timeouts-retries": timeoutsRetries,
  "reliability/observability": observability,
  "architecture/monolith-microservices": monolithMicroservices,
  "architecture/service-discovery": serviceDiscovery,
  "architecture/sagas": sagas,
  "architecture/batch-stream": batchStream,
  "security/authentication": authentication,
  "security/authorization": authorization,
  "security/encryption-secrets": encryptionSecrets,
  "shipping/testing": testing,
  "shipping/ci-cd": ciCd,
  "whole-systems/hld-lld": hldLld,
  "whole-systems/url-shortener": urlShortener,
  "whole-systems/news-feed": newsFeed,
  "whole-systems/chat-system": chatSystem,
};
