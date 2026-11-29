/* eslint-disable */
/**
 * GENERATED FILE — do not edit by hand. Regenerate with: npm run sync:radar
 *
 * Build-time Cloudflare Radar Web Bot Auth signer table (synced 2026-11-29T14:23:45Z).
 * Produced by scripts/build-radar-signers.mjs from the Radar bots catalogue; each signer's
 * JWKS directory was fetched at build time. This module is PURE: no I/O, no platform APIs,
 * safe to import from the Worker, the server and the browser.
 *
 * TRUST MODEL
 * - Only bots publishing a valid public HTTPS signatureAgentUrl are included.
 * - domain_well_known: the agent URL was an origin (or the exact well-known path); the
 *   directory is that origin's /.well-known/http-message-signatures-directory.
 * - exact_uri: the agent URL had an explicit path; that exact URL is the directory. A
 *   well-known path is never appended to a path URL.
 * - keys: [] means the directory was temporarily unreachable or had no acceptable keys at
 *   sync time, NOT that the agent is untrusted. Absence of data is never proof of identity.
 * - Categories are mapped into the canonical AgentCategory taxonomy from ./agentRegistry.
 */
import type { AgentCategory } from './agentRegistry';

export type RadarTrustScope = 'domain_well_known' | 'exact_uri';

/** Minimal build-time JWK: RFC 7638 thumbprint plus only the members needed for verification. */
export interface RadarSignerKey {
  kty: 'OKP' | 'RSA';
  crv?: 'Ed25519';
  x?: string;
  n?: string;
  e?: string;
  kid?: string;
  jkt: string;
  alg?: 'EdDSA' | 'PS512';
  nbf?: number;
  exp?: number;
}

export interface RadarWbaSigner {
  agentId: string;
  operator: string;
  trustScope: RadarTrustScope;
  canonicalAgentUri: string;
  directoryUrl: string;
  directoryHosts: readonly string[];
  category: AgentCategory;
  keys: readonly RadarSignerKey[];
}

export interface RadarAgentMeta {
  id: string;
  slug: string;
  name: string;
  operator: string;
  kind: string;
  category: string;
  canonicalCategory: AgentCategory;
  userAgentPatterns: readonly string[];
}

/** Radar-derived Web Bot Auth signers, sorted by agentId. */
export const RADAR_WBA_SIGNERS: readonly RadarWbaSigner[] = [
  {
    "agentId": "37auditsbot",
    "operator": "37 Audits",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.37audits.com",
    "directoryUrl": "https://www.37audits.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.37audits.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "cBVhSBYgdH6NTn3q6lCRzH5JUulYrVINOvsyQ3zisOs",
        "alg": "EdDSA",
        "jkt": "hI4TGpZ_rlJ3i-91ggHnHbVjnXbzGFMPAcxWhzm3MdE"
      }
    ]
  },
  {
    "agentId": "4ort",
    "operator": "4ort",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://4ort.net",
    "directoryUrl": "https://4ort.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "4ort.net"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ypVIkuGgSKVEftHec61d2HL_UbLofDjk91ZAyLoq47U",
        "alg": "EdDSA",
        "kid": "GqyJkHT-0Dir09yQjjzvuEH9znQE3zwfsp1pK5OknOg",
        "nbf": 1792800000,
        "exp": 1824336000,
        "jkt": "GqyJkHT-0Dir09yQjjzvuEH9znQE3zwfsp1pK5OknOg"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RjC8WHfFn8V44vNrdpQM6kib1GieOrohUpPw_Gv8vxc",
        "alg": "EdDSA",
        "kid": "sfOjwruLmFzMnik0OddPqElZBl9_T5i3Izhbr216vC8",
        "nbf": 1792800000,
        "exp": 1824336000,
        "jkt": "sfOjwruLmFzMnik0OddPqElZBl9_T5i3Izhbr216vC8"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Ji67D5uA0D4oyWlJBheLQGOUqu7_ZancrK0JXrzxQ2Q",
        "alg": "EdDSA",
        "kid": "ZSTujQJOaMj2pvR8rHCoXLzunSSNfS7aklTmAm-Orlg",
        "nbf": 1788652800,
        "exp": 1820188800,
        "jkt": "ZSTujQJOaMj2pvR8rHCoXLzunSSNfS7aklTmAm-Orlg"
      }
    ]
  },
  {
    "agentId": "7be",
    "operator": "7BE",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://7be.io",
    "directoryUrl": "https://7be.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "7be.io"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "9bot",
    "operator": "9bot",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://9bot.com.br",
    "directoryUrl": "https://9bot.com.br/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "9bot.com.br"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "TO87xr13vSTOA639SDsf3xhqvVGwSPFkT60xl5NirBU",
        "alg": "EdDSA",
        "jkt": "pCngqIOaYf6youaUBz_SoBO1q7hJD6OmeDgH_L4Avy0"
      }
    ]
  },
  {
    "agentId": "a1_user",
    "operator": "A1",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api-staging.aone.dev",
    "directoryUrl": "https://api-staging.aone.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api-staging.aone.dev"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pGxRbYulaneRCt-Vj5jXeVKQtLuXLt_B5OguXqGhP6Y",
        "alg": "EdDSA",
        "jkt": "X5xJ50kCbJh4ZOfw5ANc8Fwn6HZZdY1tBrCW5QLBtLU"
      }
    ]
  },
  {
    "agentId": "a9n9_agent001",
    "operator": "visybl",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent001.a9n9.net",
    "directoryUrl": "https://agent001.a9n9.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent001.a9n9.net"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GY0BrY36--NOla9uuJb7NzCH4u6ezc3qEUPE6_1E6_4",
        "alg": "EdDSA",
        "kid": "H6QiDPV7xqd7RkD635Pft7DcUf7jc5snoTjQ-gvBnzc",
        "jkt": "H6QiDPV7xqd7RkD635Pft7DcUf7jc5snoTjQ-gvBnzc"
      }
    ]
  },
  {
    "agentId": "abarrotebot",
    "operator": "Mi Abarrote",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://beta.miabarrote.cl",
    "directoryUrl": "https://beta.miabarrote.cl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "beta.miabarrote.cl"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "accesssparkbot",
    "operator": "Inner Spark Media, LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.accessspark.io",
    "directoryUrl": "https://app.accessspark.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.accessspark.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gFt2K9W5vsmkbRRYpAAlktEKIhsT-L1C2ZKDac0W4ZM",
        "alg": "EdDSA",
        "jkt": "yv1JxVyzKhLhgzAdpNlk61dxGgTXwCfWzvQAWDxvXzc"
      }
    ]
  },
  {
    "agentId": "acurratebrandscan",
    "operator": "Acurrate",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.acurrate.com",
    "directoryUrl": "https://www.acurrate.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.acurrate.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "AUK0jT56kevt9jygIhdBTOvKNTPL8xm3PMwtE1CDF9Q",
        "alg": "EdDSA",
        "jkt": "n_cOrQnAFfjXofzbkbvN2V0Y5DC-hS97NyHHA_gWYmY"
      }
    ]
  },
  {
    "agentId": "adfenix_segmentation_crawler",
    "operator": "Realforce",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.realforce.com",
    "directoryUrl": "https://api.realforce.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.realforce.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XXZWY68IuIImX06SXPQG2ukcXV1YXGpVe-gUMxuK6bk",
        "alg": "EdDSA",
        "jkt": "bFEhi6Yo2Fe1ZEvbAx-0mJTLksWTnPwEkM6CDIJAkSw"
      }
    ]
  },
  {
    "agentId": "admitindexbot",
    "operator": "Viera Professional Services",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://admitindex.com",
    "directoryUrl": "https://admitindex.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "admitindex.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Uh1whvrmzR--HzkHI2rUYr84t9AMDAMvSFgmsQC5ZZs",
        "alg": "EdDSA",
        "kid": "b1F2Mu4KKPac6zuR4oaQ3I6RLE7a-bpda76udv_sLPU",
        "jkt": "b1F2Mu4KKPac6zuR4oaQ3I6RLE7a-bpda76udv_sLPU"
      }
    ]
  },
  {
    "agentId": "advitics_atlas",
    "operator": "Covision Technology AS",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://advitics.no",
    "directoryUrl": "https://advitics.no/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "advitics.no"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "R-8MPldfmfPo_bHs8zL_N04Zb0dV0X3yocH1TLiqhKQ",
        "alg": "EdDSA",
        "kid": "J2joOk3mLZX1ZcV9REGk8RQ2ZCbeb-K6FkpiWwtH6E0",
        "jkt": "J2joOk3mLZX1ZcV9REGk8RQ2ZCbeb-K6FkpiWwtH6E0"
      }
    ]
  },
  {
    "agentId": "agenstrybot",
    "operator": "Agenstry",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agenstry.com",
    "directoryUrl": "https://agenstry.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agenstry.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "z94pMXdPdsYcXDFyLkKJl2tegiaTJ9sBepHLlB5XOS4",
        "alg": "EdDSA",
        "kid": "WPA-a7QD-8qGRMsI5homhBjWifI98Hg_LjGTqo3tgUc",
        "jkt": "WPA-a7QD-8qGRMsI5homhBjWifI98Hg_LjGTqo3tgUc"
      }
    ]
  },
  {
    "agentId": "agent_ready_report",
    "operator": "agenticplug.ai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://scan.agenticplug.ai",
    "directoryUrl": "https://scan.agenticplug.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "scan.agenticplug.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gNmf3U98ISO0D5kWTXlBSqacQOmOJztw8HvTWcFQNBE",
        "alg": "EdDSA",
        "kid": "ZdNXMq33FlbCtxkf3KM3h72sbuO2Wk4-6jUK73kNfcI",
        "jkt": "ZdNXMq33FlbCtxkf3KM3h72sbuO2Wk4-6jUK73kNfcI"
      }
    ]
  },
  {
    "agentId": "agentdrives_agent",
    "operator": "AgentDrives",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.agentdrives.com",
    "directoryUrl": "https://agent.agentdrives.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.agentdrives.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "DLQvfPX4-_Rwzm5kaostNiSl51D4VYDIfFyuuy_Cc2g",
        "alg": "EdDSA",
        "kid": "H8P8CVs0C8y5FkwW5yRQkQxAglTx7JzI2ML2_cgk9BA",
        "jkt": "H8P8CVs0C8y5FkwW5yRQkQxAglTx7JzI2ML2_cgk9BA"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "quAkPpQj4G98EsLAlu_gz6lU0n--kdO8L9kwea450zE",
        "alg": "EdDSA",
        "kid": "BgP2W5PqWvAE_WO6NjkUYvVcnN2W5xvqKo4FSQ5iOI0",
        "jkt": "BgP2W5PqWvAE_WO6NjkUYvVcnN2W5xvqKo4FSQ5iOI0"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yLKSvNF_nehbomoSVLIRTNWG4sjrSlKNz-K9sv-Q9xU",
        "alg": "EdDSA",
        "kid": "qH6yzc7CRsdNAG7inw-2XInbO7QPeAeCYefaDJYshnE",
        "jkt": "qH6yzc7CRsdNAG7inw-2XInbO7QPeAeCYefaDJYshnE"
      }
    ]
  },
  {
    "agentId": "agentic_alexa",
    "operator": "Amazon (Agentic Alexa)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://london-science.rufus.amazon.dev",
    "directoryUrl": "https://london-science.rufus.amazon.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "london-science.rufus.amazon.dev"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "JzLhGDNjDJQ7NOkfMQ9nhFW6Zz0QM9A3Ia95m80lwp0",
        "alg": "EdDSA",
        "kid": "CK7Y05xnqjdMFQRYbAr3NI4YQmecRH6UizFnwejouRE",
        "nbf": 1795962064,
        "exp": 1796566924,
        "jkt": "CK7Y05xnqjdMFQRYbAr3NI4YQmecRH6UizFnwejouRE"
      }
    ]
  },
  {
    "agentId": "agentic_seo_check",
    "operator": "RIVI Software",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agentic-seo.org",
    "directoryUrl": "https://agentic-seo.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agentic-seo.org"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "sqV8VVPMDozvm-umqayuieMCvfmwIKdAf5Z2OEkULjU",
        "alg": "EdDSA",
        "jkt": "N-DRFpo8xRAfAZAeUfrtU4Z6wct_fheiAxSRG8_tbCA"
      }
    ]
  },
  {
    "agentId": "agenticwebcensusbot",
    "operator": "Omitsis",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agenticwebcensus.com",
    "directoryUrl": "https://agenticwebcensus.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agenticwebcensus.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vKLxP3C9R8rq6e6P3I3S5Y4iVTZXMqHPBMxrYPXQfL4",
        "alg": "EdDSA",
        "jkt": "Sf5_rAT4htcl7dhvR58UM7DLCwb6K0d4czv1KBj3DyU"
      }
    ]
  },
  {
    "agentId": "agentreadywebsitebot",
    "operator": "AgentReadyWebsite",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agentreadywebsite.io",
    "directoryUrl": "https://agentreadywebsite.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agentreadywebsite.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qc9yrmCyV-ThBKGakVDaOgsPSbg5Ovmqhmm-PFnzs_A",
        "alg": "EdDSA",
        "kid": "W98xKj7COI1i_Y6kRMExq8qihbnGdLYDq5YpcTM_uNo",
        "jkt": "W98xKj7COI1i_Y6kRMExq8qihbnGdLYDq5YpcTM_uNo"
      }
    ]
  },
  {
    "agentId": "agentsycapturebot",
    "operator": "Agentsy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://platform.agentsy.report",
    "directoryUrl": "https://platform.agentsy.report/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "platform.agentsy.report"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5flQfoI_aOUuQIqFwWjAF8DiGR0tkOXo57Tu_RpXEFU",
        "alg": "EdDSA",
        "jkt": "1fL5nA0nvf8TnCLRjn4DSPCv4QrgbiTpWS6fgZROh6U"
      }
    ]
  },
  {
    "agentId": "agi_agent_2",
    "operator": "AGI, Inc",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.agi.tech",
    "directoryUrl": "https://api.agi.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.agi.tech"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qr79VFyuSpDwQaZ72Ns4E7T96g-3fX8i4INRaOmJO8M",
        "alg": "EdDSA",
        "kid": "CFtgCkbTK8KSwYj5E96RGZJcmLuIjOj5rcCPupChTQA",
        "jkt": "CFtgCkbTK8KSwYj5E96RGZJcmLuIjOj5rcCPupChTQA"
      }
    ]
  },
  {
    "agentId": "agingresearchnewsbot",
    "operator": "AgingResearch.News",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agingresearch.news",
    "directoryUrl": "https://agingresearch.news/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agingresearch.news"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "M2tezk_u21pNRdwqYHkKwp-jyc2owzGHvb8G8d6HcMM",
        "alg": "EdDSA",
        "kid": "r0hk4IiTP-9fsxRneZ9MkpwwPgZUvGkEZGasmSmmwjo",
        "jkt": "r0hk4IiTP-9fsxRneZ9MkpwwPgZUvGkEZGasmSmmwjo"
      }
    ]
  },
  {
    "agentId": "agorafcbot",
    "operator": "Tricolor Agora",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://tricoloragora.com.br",
    "directoryUrl": "https://tricoloragora.com.br/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "tricoloragora.com.br"
    ],
    "category": "link_preview",
    "keys": []
  },
  {
    "agentId": "ahi_life_watcher",
    "operator": "Align Horizons Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ready.ahilife.ca",
    "directoryUrl": "https://ready.ahilife.ca/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ready.ahilife.ca"
    ],
    "category": "link_preview",
    "keys": []
  },
  {
    "agentId": "ai_search_external",
    "operator": "Cloudflare",
    "trustScope": "exact_uri",
    "canonicalAgentUri": "https://search.ai.cloudflare.com/external/.well-known/http-message-signatures-directory",
    "directoryUrl": "https://search.ai.cloudflare.com/external/.well-known/http-message-signatures-directory",
    "directoryHosts": [],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6W4o-RAO5Yq71tmbbMjMEEfNpeMTTIOgPaV-h2VsSoY",
        "alg": "EdDSA",
        "jkt": "Zsl8tctvhPYBnHbacdHDUhHoLzCMdApq94Y63WdoMzU"
      }
    ]
  },
  {
    "agentId": "aidealiobot",
    "operator": "aidealio",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.aidealio.com",
    "directoryUrl": "https://www.aidealio.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.aidealio.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WWdOaIRWmSREGfiEHqaBPuy6xN41uFIeFsykuM8Mem4",
        "alg": "EdDSA",
        "jkt": "aQKAMDZtdfH098yncH8SbdVuRV_hRIYBNsKlrLKiwgQ"
      }
    ]
  },
  {
    "agentId": "aiorybot_user",
    "operator": "Aiory",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://aiory.app",
    "directoryUrl": "https://aiory.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "aiory.app"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oU5o5bIGE1oPwwoWXes-NRZUXsqq17DTQwCYHeck1Qo",
        "alg": "EdDSA",
        "kid": "_jK_vQMZO1nx-0KxrHG6SArBkTQsUPudFAfq0MTZFVE",
        "jkt": "_jK_vQMZO1nx-0KxrHG6SArBkTQsUPudFAfq0MTZFVE"
      }
    ]
  },
  {
    "agentId": "aiwebindex",
    "operator": "Lyrenth",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.lyrenth.com",
    "directoryUrl": "https://api.lyrenth.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.lyrenth.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "i5y-kdYWmMyODuzYKkCBZfLEip8s8RU96JPPM5nsCeQ",
        "alg": "EdDSA",
        "kid": "fklKy4PQxv4fvWmHtz8oaNxWcYTklIP_kdN2cYE9Vg4",
        "jkt": "fklKy4PQxv4fvWmHtz8oaNxWcYTklIP_kdN2cYE9Vg4"
      }
    ]
  },
  {
    "agentId": "algoprobot",
    "operator": "AlgoProClub",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ide.algopro.hu",
    "directoryUrl": "https://ide.algopro.hu/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ide.algopro.hu"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "tN-zMDpGLxy4-Eg2CJOmDHxTpWmFmn0x2T4aw0gKtQQ",
        "alg": "EdDSA",
        "kid": "lUY0NuM20BIs1DI9VDSNni2iKTWRqjxqx2xPMsZnIa0",
        "nbf": 1795334054024,
        "exp": 1797926114024,
        "jkt": "lUY0NuM20BIs1DI9VDSNni2iKTWRqjxqx2xPMsZnIa0"
      }
    ]
  },
  {
    "agentId": "algorithmnewsbot",
    "operator": "AlgorithmNews",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://algorithmnews.ro",
    "directoryUrl": "https://algorithmnews.ro/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "algorithmnews.ro"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "MLd6eCsiDHPjnPpXA0_VjxQol83ysn9kyaEtzOSM2-M",
        "alg": "EdDSA",
        "jkt": "_DneZXPRqKb9Ihhc4eEJzERp_U5yr4ImYSL87R8FhSo"
      }
    ]
  },
  {
    "agentId": "aliabot",
    "operator": "Alia",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.aliapopups.com",
    "directoryUrl": "https://app.aliapopups.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.aliapopups.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RXVp0yVzO0UQoGJ3WhABgn-zsutnTNUoACo0cD5detk",
        "alg": "EdDSA",
        "jkt": "F7ZRNQHDLGkd2g4iHna9Raeq3VoPAB7-cB5T6aplTdE"
      }
    ]
  },
  {
    "agentId": "allyant_sitescan",
    "operator": "Allyant",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bots.allyant.com",
    "directoryUrl": "https://bots.allyant.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bots.allyant.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "emqmx-joGqfR85AOWWS2XCkScfHaqE_9ueFdVnvEDLU",
        "alg": "EdDSA",
        "kid": "KmHyIKfeNRN_lbCAf3b6pvHHdcjK7CojXx2EtI7BALA",
        "jkt": "KmHyIKfeNRN_lbCAf3b6pvHHdcjK7CojXx2EtI7BALA"
      }
    ]
  },
  {
    "agentId": "alori_personal_assistant",
    "operator": "Alori",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.alori.dev",
    "directoryUrl": "https://www.alori.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.alori.dev"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1LAJUTvfteKIQBmv3YMmERE5qRhgwU_fnqsDNpD9FhM",
        "alg": "EdDSA",
        "jkt": "Fpe8xtHcpgdCOLBKbnAEWI-kRnytt65KZ18j-_MooSM"
      }
    ]
  },
  {
    "agentId": "altziar_bot",
    "operator": "altziar",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://altziar.ro",
    "directoryUrl": "https://altziar.ro/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "altziar.ro"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "SrNxuZBzs0ziLS27jpY37v8IJrLIsWZnUdM6htirdTo",
        "alg": "EdDSA",
        "jkt": "weiqJOxpHqCkNMNSQbEUDIOXLIYYSiS_N0W70C9vU8s"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_ap_northeast_1",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://9j1592p9z7ut1.keydirectory.signer.ap-northeast-1.on.aws",
    "directoryUrl": "https://9j1592p9z7ut1.keydirectory.signer.ap-northeast-1.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "9j1592p9z7ut1.keydirectory.signer.ap-northeast-1.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8wbX8s1JasgmnuXxhlrf08e4IoQyTIYNde7mJ5QXlHE",
        "alg": "EdDSA",
        "kid": "inJowQd83eioY2Ycmtnb9ViD6sgfgt0Ncyf845LLNlg",
        "nbf": 1793385033,
        "exp": 1824921033,
        "jkt": "inJowQd83eioY2Ycmtnb9ViD6sgfgt0Ncyf845LLNlg"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_ap_south_1",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://7mktbychvtqf1.keydirectory.signer.ap-south-1.on.aws",
    "directoryUrl": "https://7mktbychvtqf1.keydirectory.signer.ap-south-1.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "7mktbychvtqf1.keydirectory.signer.ap-south-1.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "LAPdHmBbQduYQwi4GaQpPFS3yy6nVISaGL3wzuLj-nA",
        "alg": "EdDSA",
        "kid": "eeCJnxBDrz5l_au-9Y_CsdH4uJxo4l24BvgrHjudURQ",
        "nbf": 1793384955,
        "exp": 1824920955,
        "jkt": "eeCJnxBDrz5l_au-9Y_CsdH4uJxo4l24BvgrHjudURQ"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_ap_southeast_1",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://9202qkydsfse1.keydirectory.signer.ap-southeast-1.on.aws",
    "directoryUrl": "https://9202qkydsfse1.keydirectory.signer.ap-southeast-1.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "9202qkydsfse1.keydirectory.signer.ap-southeast-1.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qhp7HKzsueCHU3pp81VvxMqWrbB6pmTS25KK1Vbo3l0",
        "alg": "EdDSA",
        "kid": "00eFWYXm4JHFu-DBMX8IaH7rrFDtr6YcL6LTM_EXkfQ",
        "nbf": 1793383338,
        "exp": 1824919338,
        "jkt": "00eFWYXm4JHFu-DBMX8IaH7rrFDtr6YcL6LTM_EXkfQ"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_ap_southeast_2",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://0kpx539nu7gh4.keydirectory.signer.ap-southeast-2.on.aws",
    "directoryUrl": "https://0kpx539nu7gh4.keydirectory.signer.ap-southeast-2.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "0kpx539nu7gh4.keydirectory.signer.ap-southeast-2.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XIAiOD4HPvpAcEHduOY7Y9EEPV5oDx_88Sadl7qz9pw",
        "alg": "EdDSA",
        "kid": "PACjEvKsX_5E9IbQSzGdDSxaBFSCcrhhrLlvtAGuLe8",
        "nbf": 1793386143,
        "exp": 1824922143,
        "jkt": "PACjEvKsX_5E9IbQSzGdDSxaBFSCcrhhrLlvtAGuLe8"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_eu_central_1",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://tu2nhod1xlro1.keydirectory.signer.eu-central-1.on.aws",
    "directoryUrl": "https://tu2nhod1xlro1.keydirectory.signer.eu-central-1.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "tu2nhod1xlro1.keydirectory.signer.eu-central-1.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "okvgylAbgwdRO5SA7V4UPVdROrO_b--Eo_TTPdGstYs",
        "alg": "EdDSA",
        "kid": "_2hCpFqMk9XOFaytHGuauBgBV4Kn7Kzmc8cdqDL5_9I",
        "nbf": 1793384818,
        "exp": 1824920818,
        "jkt": "_2hCpFqMk9XOFaytHGuauBgBV4Kn7Kzmc8cdqDL5_9I"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_eu_west_1",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ednkf9m5vzr26.keydirectory.signer.eu-west-1.on.aws",
    "directoryUrl": "https://ednkf9m5vzr26.keydirectory.signer.eu-west-1.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ednkf9m5vzr26.keydirectory.signer.eu-west-1.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "91UvCQ8PwXDP0JKoBpi_AF458bKzEmvxMwxhoAgVuR8",
        "alg": "EdDSA",
        "kid": "4l3eu43lRqC92VsRvEBq-6NmUlOZKA7h48OUvkyTqQ8",
        "nbf": 1793389544,
        "exp": 1824925544,
        "jkt": "4l3eu43lRqC92VsRvEBq-6NmUlOZKA7h48OUvkyTqQ8"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_us_east",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://uiy0tzmvn4sb6.keydirectory.signer.us-east-1.on.aws",
    "directoryUrl": "https://uiy0tzmvn4sb6.keydirectory.signer.us-east-1.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "uiy0tzmvn4sb6.keydirectory.signer.us-east-1.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nY5J_Sh2HNMUn1H2nF1zsAUuTynWHHheH4TAxghbsgs",
        "alg": "EdDSA",
        "kid": "ZW7lFQn6yIm-zrwnAU2c6YJjd1pbhWytifbgtsepSZQ",
        "nbf": 1793389806,
        "exp": 1824925806,
        "jkt": "ZW7lFQn6yIm-zrwnAU2c6YJjd1pbhWytifbgtsepSZQ"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_us_east_2",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://hu2py9dwu3f96.keydirectory.signer.us-east-2.on.aws",
    "directoryUrl": "https://hu2py9dwu3f96.keydirectory.signer.us-east-2.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "hu2py9dwu3f96.keydirectory.signer.us-east-2.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xS_PUG5tqUD3E1dr4kfJHoO6hpTNjlfMwAy-JBJcORI",
        "alg": "EdDSA",
        "kid": "nXxp7MughoVSS3-dvXfW2VJYo1QJ4eEdsgxWSM8iNYM",
        "nbf": 1793383461,
        "exp": 1824919461,
        "jkt": "nXxp7MughoVSS3-dvXfW2VJYo1QJ4eEdsgxWSM8iNYM"
      }
    ]
  },
  {
    "agentId": "amazon_bedrock_agentcore_browser_us_west",
    "operator": "Amazon",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://qvu01xxw76p21.keydirectory.signer.us-west-2.on.aws",
    "directoryUrl": "https://qvu01xxw76p21.keydirectory.signer.us-west-2.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "qvu01xxw76p21.keydirectory.signer.us-west-2.on.aws"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wPSYyoGRqX8SBdYTFMW6vJtrJvHNdSDghOEP_avIa74",
        "alg": "EdDSA",
        "kid": "dgvKKgW6pIFnhQ3LfVJZP8hT38eQUSRM8JomWO8ZXO0",
        "nbf": 1793389719,
        "exp": 1824925719,
        "jkt": "dgvKKgW6pIFnhQ3LfVJZP8hT38eQUSRM8JomWO8ZXO0"
      }
    ]
  },
  {
    "agentId": "ameen",
    "operator": "Mahmood Thamer A. Alreefi (CR 201087-1, Bahrain)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.heyameen.com",
    "directoryUrl": "https://agent.heyameen.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.heyameen.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8AZ4RRh1fd--sW30ivpO2LNXM4fiKGTeFF6VzbgKMUM",
        "alg": "EdDSA",
        "kid": "R-su2bCSXCV5-3Iv5P7_x5jLl9HK9hMkPM8nXQZkEnU",
        "jkt": "R-su2bCSXCV5-3Iv5P7_x5jLl9HK9hMkPM8nXQZkEnU"
      }
    ]
  },
  {
    "agentId": "anchor_browser",
    "operator": "Anchor",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.anchorbrowser.io",
    "directoryUrl": "https://api.anchorbrowser.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.anchorbrowser.io"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KHyMYfI7JOh2r8kOzU7PSQ_2jWB3aE6A1wPCziRjpWQ",
        "alg": "EdDSA",
        "kid": "xA8MxwyS5igwFnAlQQ7Rnu2D4hDE0QqjQIKAQ51JQpU",
        "jkt": "xA8MxwyS5igwFnAlQQ7Rnu2D4hDE0QqjQIKAQ51JQpU"
      }
    ]
  },
  {
    "agentId": "anticlonebot",
    "operator": "AntiClone",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://anticlone.de",
    "directoryUrl": "https://anticlone.de/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "anticlone.de"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "53p62Wj7cjI3vweu2zgX76kQU3vZkdq_BdMrJXmU7Sw",
        "alg": "EdDSA",
        "kid": "8S0UX60MNUkSLy6-hl6Z140WkS1Ft0L1haX5UYjED7Y",
        "jkt": "8S0UX60MNUkSLy6-hl6Z140WkS1Ft0L1haX5UYjED7Y"
      }
    ]
  },
  {
    "agentId": "antunbot",
    "operator": "Antun",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://antun.am",
    "directoryUrl": "https://antun.am/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "antun.am"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5kFY0546ILtHGKDFn3FzfGh3yCFn-0nMGV6J4E0VcW4",
        "alg": "EdDSA",
        "jkt": "uBQJ8OMKx4kCjL4QzVzZcV1oAFCcl4-g_vTMkJrTbac"
      }
    ]
  },
  {
    "agentId": "anysearchuser",
    "operator": "AnySearch",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.anysearch.com",
    "directoryUrl": "https://bot.anysearch.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.anysearch.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "OIE08whN3OHkN-wAkVi84qbCCdXaD2EPjsyEZJXf8Tc",
        "alg": "EdDSA",
        "jkt": "v_V_fXw-f1TY7RrlE9dI9ZraEBEEhxGJ_Wc86dJi7RM"
      }
    ]
  },
  {
    "agentId": "apify_website_content_crawler",
    "operator": "Apify",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.apify.com",
    "directoryUrl": "https://api.apify.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.apify.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "HgKJFvgRyjhN_l4FhwmeQq13Dcfx6D0IJ5a5-2SncJ8",
        "alg": "EdDSA",
        "kid": "HZRf9CBrLrPSgPm425RRDMFGOhUf701P6tCpgL4-DNA",
        "jkt": "HZRf9CBrLrPSgPm425RRDMFGOhUf701P6tCpgL4-DNA"
      }
    ]
  },
  {
    "agentId": "aporrhoiabot",
    "operator": "aporrhoia",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://aporrhoia.com",
    "directoryUrl": "https://aporrhoia.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "aporrhoia.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xoXbxNnxJ1HlR-XvhAVusHsRM27aiFBPHpOyUoozKoQ",
        "alg": "EdDSA",
        "kid": "tmTNQXGfYmgK6JUQ03143g-H9ScGPesDwfow1P4P9Uo",
        "nbf": 1790271535,
        "jkt": "tmTNQXGfYmgK6JUQ03143g-H9ScGPesDwfow1P4P9Uo"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "M4XSCy6K83lIwEHXGXYBLlK1Vpynr2epJ1QeIVTHl-I",
        "alg": "EdDSA",
        "kid": "buFqd1FqABM7FocAz-6-UOxE50m4ZghgDhR-X2OlRcw",
        "nbf": 1794681715,
        "jkt": "buFqd1FqABM7FocAz-6-UOxE50m4ZghgDhR-X2OlRcw"
      }
    ]
  },
  {
    "agentId": "appearance",
    "operator": "Appearance",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://appearance.app",
    "directoryUrl": "https://appearance.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "appearance.app"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "B8FF8M351cNZXgx98finms21KZ_ra0f8RsAuGTPx6O0",
        "alg": "EdDSA",
        "jkt": "xre4e4tl54dt2bJO7UCCwAJfEAgaRnCUt16uELM6CcM"
      }
    ]
  },
  {
    "agentId": "appfoxsitecheck",
    "operator": "appfox",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://appfox.com",
    "directoryUrl": "https://appfox.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "appfox.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GjlhFHA4gdBDjUC7yHCCVcWGdrIY6POYEwr2Znm6L6M",
        "alg": "EdDSA",
        "jkt": "fM79OgBM__-dfqpSvTFfes9AlmfJwUJipOh0Qpgc8sU"
      }
    ]
  },
  {
    "agentId": "appsupplyindexbot",
    "operator": "App Supply Index",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.appsupplyindex.com",
    "directoryUrl": "https://api.appsupplyindex.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.appsupplyindex.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "PTi7XdgN4FjUG7VgNFC_uw9yurzxPum1gOWKd2hhQfk",
        "alg": "EdDSA",
        "jkt": "XIBmJCjzGN9_6JKFITIgNUVZi-R7kl0bIx93NlMehkw"
      }
    ]
  },
  {
    "agentId": "appwatchbot",
    "operator": "AppWatch",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://appwatch.ai",
    "directoryUrl": "https://appwatch.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "appwatch.ai"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "arachnid_shield_api",
    "operator": "Canadian Centre for Child Protection",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://projectarachnid.com",
    "directoryUrl": "https://projectarachnid.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "projectarachnid.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ZCHSBADCpBV9k-dxZJq0C6YqWKSBMpJmvhNWf_3rY6w",
        "alg": "EdDSA",
        "jkt": "S5Y-u0RlDKk5H5eozgWIT-NH2eHOaz1ARsBhBIunf_g"
      }
    ]
  },
  {
    "agentId": "archstudiobot",
    "operator": "Alpa Design Lab LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.architecturestudio.ai",
    "directoryUrl": "https://bot.architecturestudio.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.architecturestudio.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uJFQOSlx6j8BRVAKQn-JjfAGS9r2bR9DwoTsAOTxCq8",
        "alg": "EdDSA",
        "jkt": "JTK-LZPr0GDNloEqpZBohrs9-deZWylzooAnoAA135M"
      }
    ]
  },
  {
    "agentId": "argandbot",
    "operator": "Argand",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://argand.org",
    "directoryUrl": "https://argand.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "argand.org"
    ],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "argios_monitoring_bot",
    "operator": "IPS INTERNATIONNAL",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.argios.app",
    "directoryUrl": "https://api.argios.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.argios.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "s0BvFJs5-2TIyn7fDdKl1ogOD2XCHyOYGa9ajASRgKQ",
        "alg": "EdDSA",
        "jkt": "K42OW69Tz3SKRP9f1_6ijtnqZ8ScbsWZFwritG0-yh4"
      }
    ]
  },
  {
    "agentId": "argonmediaanalyzer_1_0",
    "operator": "Engramic",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.argon.news",
    "directoryUrl": "https://www.argon.news/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.argon.news"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Wt_2sxEivVgX1zdGuHA2IRCqWp1re95QK2LSw4OQomw",
        "alg": "EdDSA",
        "jkt": "dmmJJfTOJuxkQkxmudZKv-9Zqn_01wRT8vvep-ZKV2Q"
      }
    ]
  },
  {
    "agentId": "artsdata_crawler",
    "operator": "Culture Creates",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://kg.artsdata.ca",
    "directoryUrl": "https://kg.artsdata.ca/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "kg.artsdata.ca"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Rhb7nY3wKiqgz7E-6JeH4cW1vqkJAlrHHHdKPZIo50E",
        "alg": "EdDSA",
        "jkt": "nqBDjj0MadzG_URItCeeMStABPlylL7R_pq1aLGQCUo"
      }
    ]
  },
  {
    "agentId": "askseobot",
    "operator": "ASK SEO",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://askseo.me",
    "directoryUrl": "https://askseo.me/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "askseo.me"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "s5qnkDWmYdrM3lrG6ue3nYcjYvw_0ro-fXkRnm7Tu_0",
        "alg": "EdDSA",
        "jkt": "kyqAyCsZ5DrSnG9UDVAuZFakcQRISQgVBbeJ2ZEeBL0"
      }
    ]
  },
  {
    "agentId": "askurl_bot",
    "operator": "Nurilab Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://askurl.io",
    "directoryUrl": "https://askurl.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "askurl.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Ume4BUi752dn0C2y47E1MNwcsR7BE3dX1lCdsqKCw6E",
        "alg": "EdDSA",
        "kid": "h85T0MHXfilJWW1Arpx3gWdfFseY2RG_Fi7m8QU5e7g",
        "jkt": "h85T0MHXfilJWW1Arpx3gWdfFseY2RG_Fi7m8QU5e7g"
      }
    ]
  },
  {
    "agentId": "assaybot",
    "operator": "Assay",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://readassay.com",
    "directoryUrl": "https://readassay.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "readassay.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "iXTiOCi5o1jobtN8K_tAnIJOugWPXXUv9SDxZ_evfaQ",
        "alg": "EdDSA",
        "jkt": "vR_FUfS8yAQZcN3iu5Pe9_gBzjXidLHlR2l5cX6XRp8"
      }
    ]
  },
  {
    "agentId": "asura",
    "operator": "davenicoll.com",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://davenicoll.com",
    "directoryUrl": "https://davenicoll.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "davenicoll.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5ktkaDbvtlhN9aRy7MyMEETnh6jVq4QqPgwQTlHN97o",
        "alg": "EdDSA",
        "jkt": "lRZJ6lzal4a82t8zXXvWoMxYBnkK_nID-wS1VR8NC10"
      }
    ]
  },
  {
    "agentId": "asyntaibot",
    "operator": "Asyntai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://asyntai.com",
    "directoryUrl": "https://asyntai.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "asyntai.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "OmA3AbIdtNzn2gmiRGZSBcCkW05m3f2qSVkwiHkZPQc",
        "alg": "EdDSA",
        "jkt": "5Eszi04sOP80wwSogcEn7ebTovxm3hfwOvbiYoetNGc"
      }
    ]
  },
  {
    "agentId": "atticus",
    "operator": "Atticus Health",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://hooks.atticushealth.com",
    "directoryUrl": "https://hooks.atticushealth.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "hooks.atticushealth.com"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "audd",
    "operator": "AudD, LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://audd.io",
    "directoryUrl": "https://audd.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "audd.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Tdk923tJj1LUVkkKUQOW2OgUCIx5z6_eKC6acqwC4Jg",
        "alg": "EdDSA",
        "kid": "xV7oOW9P-yP0a-qiq5VSrmnPC4jN4catWrB7eHBLox4",
        "nbf": 1754332862,
        "exp": 1796566930,
        "jkt": "xV7oOW9P-yP0a-qiq5VSrmnPC4jN4catWrB7eHBLox4"
      }
    ]
  },
  {
    "agentId": "auditpro",
    "operator": "Shiloh Concept",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.shiloh-concept.fr",
    "directoryUrl": "https://www.shiloh-concept.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.shiloh-concept.fr"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "eIW5MRdAyITaAdUb09whjxrpaak9i3f0vpdwEWjxPqw",
        "alg": "EdDSA",
        "kid": "G_dXukOZoy0we6y18MRmnQCRcU1n6PiKv9S1MZ4QQxA",
        "nbf": 1795962130,
        "jkt": "G_dXukOZoy0we6y18MRmnQCRcU1n6PiKv9S1MZ4QQxA"
      }
    ]
  },
  {
    "agentId": "auditshopbot",
    "operator": "AuditShop",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://auditshop.sk",
    "directoryUrl": "https://auditshop.sk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "auditshop.sk"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Pr_Tl2sWJsxJ0Aaqcf2pMuXVxASb3lhU8sWzlclTLIc",
        "alg": "EdDSA",
        "kid": "aUyXSK9VXBi2e0u6aXA29TY441l_AkDAH_GHSQI3Ebc",
        "jkt": "aUyXSK9VXBi2e0u6aXA29TY441l_AkDAH_GHSQI3Ebc"
      }
    ]
  },
  {
    "agentId": "authentive",
    "operator": "Authentive",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://authentive.ai",
    "directoryUrl": "https://authentive.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "authentive.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "_HeSRD7M_p9Nj60xOLP2Z_52-qdR8xMIkqDjihuMzJI",
        "alg": "EdDSA",
        "kid": "sa-ZmjXGhAWKJoieWFGmMGf41hP_FUIqjyCKEJjY8mQ",
        "jkt": "sa-ZmjXGhAWKJoieWFGmMGf41hP_FUIqjyCKEJjY8mQ"
      }
    ]
  },
  {
    "agentId": "automagic_labs_srp_auditor",
    "operator": "AutoMagic Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://automagiclabs.ai",
    "directoryUrl": "https://automagiclabs.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "automagiclabs.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "m3qXVYoWZ-EhodcnDnKroqIIY4-J_Y9pofZ4aTHRFCY",
        "alg": "EdDSA",
        "jkt": "9jvfCE5PR0h4uR3M1LiOOS9vEuAC1LuVJSMfgedmRTQ"
      }
    ]
  },
  {
    "agentId": "autopasha",
    "operator": "AutoPasha",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://autopasha.ru",
    "directoryUrl": "https://autopasha.ru/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "autopasha.ru"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "h56_MdJvOuhknR98PvY9PRuyh2wx8QHrvCVn6HrkFJg",
        "alg": "EdDSA",
        "jkt": "u0B1F1EXG-tc7nmr1DCv3_m2to3mIG4VP-MOM3yu3Ok"
      }
    ]
  },
  {
    "agentId": "axionreader",
    "operator": "Axion Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://open.getaxionlabs.com",
    "directoryUrl": "https://open.getaxionlabs.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "open.getaxionlabs.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gduMaGKSH1qhIHY0Fiy8eX4N2gjhSg831J3_PH0a8pc",
        "alg": "EdDSA",
        "kid": "JeM9D2MyA8kqxvS3GeKq-E7Bs4NIAoChUuOOc6dZ_pw",
        "jkt": "JeM9D2MyA8kqxvS3GeKq-E7Bs4NIAoChUuOOc6dZ_pw"
      }
    ]
  },
  {
    "agentId": "axler",
    "operator": "Axler",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://browser.savino.me",
    "directoryUrl": "https://browser.savino.me/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "browser.savino.me"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GS9_uVBhM0D9d1jH2EBXqTNCGQ11HlJDinYeuR6duMg",
        "alg": "EdDSA",
        "jkt": "sXBAtOL-n4QOG0Eb6lJtoTokYKmQRdalQxoPX0z2JIQ"
      }
    ]
  },
  {
    "agentId": "banyanbot",
    "operator": "Banyan AI Technologies, LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.trybanyan.ai",
    "directoryUrl": "https://bot.trybanyan.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.trybanyan.ai"
    ],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "barefoot_style_catalog",
    "operator": "barefoot.style",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://barefoot.style",
    "directoryUrl": "https://barefoot.style/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "barefoot.style"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nD2ociDmWcwCAeps_PhxtQPf-UbBFe_AiGoPcaWqW4g",
        "alg": "EdDSA",
        "jkt": "dAqBOapZkEvB7S25gA1ZwsYRBandjHHKowklkc9aQ7E"
      }
    ]
  },
  {
    "agentId": "barefootbuyer_catalogsync",
    "operator": "BarefootBuyer",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://barefootrussia.ru",
    "directoryUrl": "https://barefootrussia.ru/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "barefootrussia.ru"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zYAMtskccqv5qrTmNaEOhzHWRnMb5sgSezwLqMcIxxM",
        "alg": "EdDSA",
        "jkt": "1YWXFR4eFdYdWszkfXR2vnl1QXF1pkZgz2FrnQGhyIw"
      }
    ]
  },
  {
    "agentId": "baselinebot",
    "operator": "Baseline",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://baseline.quest",
    "directoryUrl": "https://baseline.quest/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "baseline.quest"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2DFhKzMql-A_j7-_criOXOxsKEiqOMSeJT-v_45EnSs",
        "alg": "EdDSA",
        "jkt": "3p8k7q6nfz4-dOBwZF03kth0MJHIkMgdSkWpDt0XVE0"
      }
    ]
  },
  {
    "agentId": "beanwiredbot",
    "operator": "Beanwired",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://beanwired.com",
    "directoryUrl": "https://beanwired.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "beanwired.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ABj-SxqBoaZ0Bx1Yc3c5xar_lnz7mi40BjPtPX8jXRg",
        "alg": "EdDSA",
        "jkt": "PstCURfdCx0-fYCEYniUY4Rp67Zr7bPKHqJQ6xdm-ac"
      }
    ]
  },
  {
    "agentId": "belby",
    "operator": "Scalar Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://belby.ai",
    "directoryUrl": "https://belby.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "belby.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "MSGhzaloIUadwO7wDpj9_uwX7rI42MCu8IG4kZ7dtDs",
        "alg": "EdDSA",
        "kid": "L_hRH8RFqi_sxrCrl1pAioKhuiOWJ3VOgBpQopDteDc",
        "nbf": 1792372887,
        "exp": 1855444887,
        "jkt": "L_hRH8RFqi_sxrCrl1pAioKhuiOWJ3VOgBpQopDteDc"
      }
    ]
  },
  {
    "agentId": "bellezacheckbot",
    "operator": "BellezaCheck",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.bellezacheck.cl",
    "directoryUrl": "https://www.bellezacheck.cl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.bellezacheck.cl"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Jg7ZwFC8GMurmNn0PRYgVm77lI-7gY-K3ztNYWxndV4",
        "alg": "EdDSA",
        "jkt": "jc2FH4VUhGr8Ia5X-pc7rIOMqNanMMixoWSyRvil7jE"
      }
    ]
  },
  {
    "agentId": "benchbulletinbot",
    "operator": "Bench Bulletin",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://benchbulletin.com",
    "directoryUrl": "https://benchbulletin.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "benchbulletin.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5WVsWCeEOdjOIGCN7oS0mOxDEb1uPuoNxYdaLSsPrQ8",
        "alg": "EdDSA",
        "jkt": "EJnaLzsYT8bTZuTVDeVZn8FdInaL4nfPA-5wU-iT92Y"
      }
    ]
  },
  {
    "agentId": "benchologycompetitorbot",
    "operator": "Benchology",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://competition.seedcast.co",
    "directoryUrl": "https://competition.seedcast.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "competition.seedcast.co"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "VpouHy5SIxlooQPaYZEcRhMJxAAF-koA83iFrK8ko9s",
        "alg": "EdDSA",
        "jkt": "SmciyNZAfFfos_gCnHCOLlL1JSpXx08vgPlUE1j5tB4"
      }
    ]
  },
  {
    "agentId": "benzielivebot",
    "operator": "Benzie.Live",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://benzie.live",
    "directoryUrl": "https://benzie.live/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "benzie.live"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ZUxdiaAzZsxK3ZvcOYUWhLKDL2TWB6pJwdM5z6eE3hs",
        "alg": "EdDSA",
        "jkt": "G4tfUNO_-qtiMsSsjNLKdbVqdHOtMr10dnUa-3dlbOs"
      }
    ]
  },
  {
    "agentId": "bestlevel",
    "operator": "BestLevel",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.thebestlevel.com",
    "directoryUrl": "https://app.thebestlevel.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.thebestlevel.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "J-OCY9Ogol_EyOGZFdvp7V7jzWG86fvJL4c0N9t47eo",
        "alg": "EdDSA",
        "jkt": "wpybKJpAQ8Het5F61DyftUaFvVcs41_qRJ7Izd3vFb8"
      }
    ]
  },
  {
    "agentId": "bidsterbot",
    "operator": "Bidster",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.bidster.ai",
    "directoryUrl": "https://bot.bidster.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.bidster.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KVpMp9TgErVZf3vy8rEYBktGpjOYZ7aG6oMyIWMf3VE",
        "alg": "EdDSA",
        "kid": "NIOH8mePckZCz4yaxRjnwKTqa03VQoG151tK-gLi6NI",
        "jkt": "NIOH8mePckZCz4yaxRjnwKTqa03VQoG151tK-gLi6NI"
      }
    ]
  },
  {
    "agentId": "bigbookprices_bot",
    "operator": "BigBookPrices",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.bigbookprices.eu",
    "directoryUrl": "https://www.bigbookprices.eu/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.bigbookprices.eu"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "bikefuchsbot",
    "operator": "Bikefuchs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bikefuchs.com",
    "directoryUrl": "https://bikefuchs.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bikefuchs.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2JhMHnO6WYpZ9l9DNxvZKKX664df_4L26-IyJnUXOKg",
        "alg": "EdDSA",
        "jkt": "4DVShbmxsOXCagdfN44-nVQdo133iaQpgrJL3iDhbww"
      }
    ]
  },
  {
    "agentId": "biquobot",
    "operator": "Biquo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://biquo.ai",
    "directoryUrl": "https://biquo.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "biquo.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "R12YnOaf8M3YdVm5_ys_gJpSLdxQZPLGUqa5eRgyFaw",
        "alg": "EdDSA",
        "kid": "biquobot-2026-key-1",
        "jkt": "LtHzfbWrHMaabjfwpJRYc0g4efFPZGDViAgCM1eT6sY"
      }
    ]
  },
  {
    "agentId": "birrabot",
    "operator": "Birrapedia",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://birrapedia.com",
    "directoryUrl": "https://birrapedia.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "birrapedia.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Ap3Jue39krqNqEwtnSqKFyk-k2xMNrR_pW9s48GwM4I",
        "alg": "EdDSA",
        "kid": "zhOwkgIVPYFMAr1m-NzxUkQcjQTVFBoW-RZPlJy9nR0",
        "nbf": 1759276800000,
        "exp": 1917043200000,
        "jkt": "zhOwkgIVPYFMAr1m-NzxUkQcjQTVFBoW-RZPlJy9nR0"
      }
    ]
  },
  {
    "agentId": "bisslbot",
    "operator": "bissl",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bissl.at",
    "directoryUrl": "https://bissl.at/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bissl.at"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "bixelbot",
    "operator": "Bixel, Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bixel.com",
    "directoryUrl": "https://bixel.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bixel.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0pd9k4Hes4d6AIZobhY1Udz47ys2jMxOG4EV9t8pbnA",
        "alg": "EdDSA",
        "jkt": "GlW2JtAMKlaFp-cVBf1bYdos4a480-lav-IxVuzylpw"
      }
    ]
  },
  {
    "agentId": "blasterbot",
    "operator": "BlasterBot",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://blaster.bot",
    "directoryUrl": "https://blaster.bot/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "blaster.bot"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "z6cqnzEERNs3MSA2cHI1qfzuLrtzChgOuxqyVc7zitE",
        "alg": "EdDSA",
        "kid": "Lxv-wDfX4Jxd0kv5lf55zgMOU8h3f0WDhO4Nk68CeEE",
        "jkt": "Lxv-wDfX4Jxd0kv5lf55zgMOU8h3f0WDhO4Nk68CeEE"
      }
    ]
  },
  {
    "agentId": "bodlensbot",
    "operator": "LPX Digital Group LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bodlens.com",
    "directoryUrl": "https://bodlens.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bodlens.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WmtFEXq2ky8uaaFB72FHt5dDR-tkSgTPvnVEl1Rd6VM",
        "alg": "EdDSA",
        "jkt": "_r3elsgN2s_z1IFKl2jFgpzoisxpCrIOMwE4AwCYIuU"
      }
    ]
  },
  {
    "agentId": "boostgeo_score_bot",
    "operator": "Lantora, LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://boostgeo-geo-score-staging.thomas-ca8.workers.dev",
    "directoryUrl": "https://boostgeo-geo-score-staging.thomas-ca8.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "boostgeo-geo-score-staging.thomas-ca8.workers.dev"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kuWnT8WPAHHaYVFIjEGo1DEOd4Mi9a5UdmepZHxCMQ4",
        "alg": "EdDSA",
        "jkt": "V8AMHtr0AczCKHfhVcwAjELPbTolapGdF72RhrcBWrc"
      }
    ]
  },
  {
    "agentId": "borderlean_product_research",
    "operator": "Borderlean LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://borderlean.com",
    "directoryUrl": "https://borderlean.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "borderlean.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "botappetitbot",
    "operator": "Milk Moon Studio",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://botappetit.ai",
    "directoryUrl": "https://botappetit.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "botappetit.ai"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gyUBHLsWX7hSFFRmHB47z-jbqN2pm3XDK4-Eh3G_xRw",
        "alg": "EdDSA",
        "jkt": "KMorZlyXuNRTtjAR15uXaNaIumrlToOVzIDk8orwSpY"
      }
    ]
  },
  {
    "agentId": "botbyebot_bs",
    "operator": "BotBye!",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://botbye.com",
    "directoryUrl": "https://botbye.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "botbye.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vIwglBwXIpHlPw9t23iSpdBtAH3WbpDV4kP6fxhQBkU",
        "alg": "EdDSA",
        "jkt": "LvG7sx8K1RLORQRkjfCUg-_eK-Y-rvTD_Eiseqp9FDU"
      }
    ]
  },
  {
    "agentId": "bothybot",
    "operator": "Highland",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bothy.tools",
    "directoryUrl": "https://bothy.tools/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bothy.tools"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "h1ivLgnCP65p_ZdW1_o0MDzSKuazRVpRt8YTkJskmuA",
        "alg": "EdDSA",
        "kid": "bRXMRBiQcoa_wQQqMc9P5wXoB1M4oqUeukxKAYb1M5I",
        "jkt": "bRXMRBiQcoa_wQQqMc9P5wXoB1M4oqUeukxKAYb1M5I"
      }
    ]
  },
  {
    "agentId": "bowernewsbot",
    "operator": "Bower",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.bower.tv",
    "directoryUrl": "https://api.bower.tv/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.bower.tv"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Vt7bcrtfTkIM6r_h01haCs7bh3gapfWY3XAC761X0bs",
        "alg": "EdDSA",
        "jkt": "DhYn2A3YpclOJyNIi71JO7l04uif7LRxahcpIBfAcSo"
      }
    ]
  },
  {
    "agentId": "brain_club_browser",
    "operator": "Brain Club",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://browser.brainclub.com",
    "directoryUrl": "https://browser.brainclub.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "browser.brainclub.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "jiOVtm_S-4X3ZUebSCSZwWkXb4LlGXzpMUNgkn7u-F4",
        "alg": "EdDSA",
        "kid": "juH7JMZ78WI2EFBHntSj3-MMtrRODN5Ue9hqImavfrg",
        "jkt": "juH7JMZ78WI2EFBHntSj3-MMtrRODN5Ue9hqImavfrg"
      }
    ]
  },
  {
    "agentId": "bridgingbot",
    "operator": "Bridging",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.bridging.center",
    "directoryUrl": "https://www.bridging.center/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.bridging.center"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oYfR0pZWv1NBv0rYwhLVk84VyIXesQ_iaItX89ZTMzE",
        "alg": "EdDSA",
        "kid": "9GoxsoXefGwILRizecEOjA_uHoOffn_wDHEFkYKK7YU",
        "jkt": "9GoxsoXefGwILRizecEOjA_uHoOffn_wDHEFkYKK7YU"
      }
    ]
  },
  {
    "agentId": "brief",
    "operator": "Tekodot Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawl.prebrief.co",
    "directoryUrl": "https://crawl.prebrief.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawl.prebrief.co"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "UvR3dw7e6_fe33dfWABZ33zdUjKzfnSSpCs8UZz9c2w",
        "alg": "EdDSA",
        "kid": "FVDQcbHKjIt4Ih9LBPiVsKFzyESKylWPJFB2pDyz_qI",
        "jkt": "FVDQcbHKjIt4Ih9LBPiVsKFzyESKylWPJFB2pDyz_qI"
      }
    ]
  },
  {
    "agentId": "broadcom_web_isolation_proxy",
    "operator": "Broadcom",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://signing.wis.sdwisgl.saasdev.broadcom.com",
    "directoryUrl": "https://signing.wis.sdwisgl.saasdev.broadcom.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "signing.wis.sdwisgl.saasdev.broadcom.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Xqa5iJfhWpD8944Q0Tj3IF5xGI_3bcykwalNZsgzacU",
        "alg": "EdDSA",
        "kid": "QxEKK54xRSKj_Mm9zhBGP9enUuHF5mQP63E62W9gFH8",
        "jkt": "QxEKK54xRSKj_Mm9zhBGP9enUuHF5mQP63E62W9gFH8"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KSpqoIV7-3xJoOafGTv8b5ZX2D5xmgO03N5v9ERFdsk",
        "alg": "EdDSA",
        "kid": "1ykCD3B0oSOn2kKmqzDahxFYiqLZElIJ3m_WjTg_Zes",
        "jkt": "1ykCD3B0oSOn2kKmqzDahxFYiqLZElIJ3m_WjTg_Zes"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Swf_2PwAduH61vMp6geEKXKZijmvfD3Ig9GV_OkqB98",
        "alg": "EdDSA",
        "kid": "OTWzjCpYBTykTOFVds9yTesxdiRa5qla-OO9m1UXRuQ",
        "jkt": "OTWzjCpYBTykTOFVds9yTesxdiRa5qla-OO9m1UXRuQ"
      }
    ]
  },
  {
    "agentId": "broadcom_web_isolation_proxy_ea",
    "operator": "Broadcom",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://signing.wis.spwisg1.saas.broadcom.com",
    "directoryUrl": "https://signing.wis.spwisg1.saas.broadcom.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "signing.wis.spwisg1.saas.broadcom.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "bxUaxKnxjY_S4oFgsLKc40B-61NYdSTaN6jE-g7geY0",
        "alg": "EdDSA",
        "kid": "LywnqWWTbf1PZ0FiJwiy84JXxr4GN8yYUbJ6UI3g6hY",
        "jkt": "LywnqWWTbf1PZ0FiJwiy84JXxr4GN8yYUbJ6UI3g6hY"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8iya-iVY1rnKd-tIGWJW_fHOujETFiCT785Mg-P5j-c",
        "alg": "EdDSA",
        "kid": "Hkf9zV_v15BaVEeMud7EgNgI_1mGrfjjBSePU9s9X9A",
        "jkt": "Hkf9zV_v15BaVEeMud7EgNgI_1mGrfjjBSePU9s9X9A"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4TAXXlP2V9OG8iavW7HisUIBWECy2HP43RAc0dC_oc4",
        "alg": "EdDSA",
        "kid": "--BgiQ2dDF35Fok0gmLuxzUUwBKzX-N1aT2KQm9tj6I",
        "jkt": "--BgiQ2dDF35Fok0gmLuxzUUwBKzX-N1aT2KQm9tj6I"
      }
    ]
  },
  {
    "agentId": "broadcom_web_isolation_proxy_prod",
    "operator": "Broadcom",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://signing.wis.spwisg2.saas.broadcom.com",
    "directoryUrl": "https://signing.wis.spwisg2.saas.broadcom.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "signing.wis.spwisg2.saas.broadcom.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rMKv5rTXuLFNdbjMBI-m0moIMbYaVtEWBmQyvtcFkmg",
        "alg": "EdDSA",
        "kid": "q24Mng4gdeC6wwWULutCQ0QOMM_9ymDeFa-OZL8eKk8",
        "jkt": "q24Mng4gdeC6wwWULutCQ0QOMM_9ymDeFa-OZL8eKk8"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "CmrA-wqOnKKJSB9tRUZCZR_XUDop7QMLuqz-E4IJ10E",
        "alg": "EdDSA",
        "kid": "Uh0j3asDHCh8WCPjc0GfvcK5xYHepEWPhYHJA_vtndU",
        "jkt": "Uh0j3asDHCh8WCPjc0GfvcK5xYHepEWPhYHJA_vtndU"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7SOYMceWJlHI0o7-93qjC7MG_rV9nkqXu8aX4hL0XLA",
        "alg": "EdDSA",
        "kid": "hxHGklY9xYrdREz8N0wz58Gmh1H1GLsbCnWQ7jEYVzg",
        "jkt": "hxHGklY9xYrdREz8N0wz58Gmh1H1GLsbCnWQ7jEYVzg"
      }
    ]
  },
  {
    "agentId": "browserbase",
    "operator": "Browserbase",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.browserbase.com",
    "directoryUrl": "https://www.browserbase.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.browserbase.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "9gbnAZOuReDdQM6_t2hqaxYK0DpIkICl7tvMIXVcDBc",
        "alg": "EdDSA",
        "kid": "55U0GjHcGmsubLfmro6FsIWTuE4wJV7oQosxZOj09Fo",
        "jkt": "55U0GjHcGmsubLfmro6FsIWTuE4wJV7oQosxZOj09Fo"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "W_Nb5TtBsxkTiXINmK-ruTqID9AKfq8FYtUhAFr_SWQ",
        "alg": "EdDSA",
        "kid": "uzW0cY_yvjX-4HSUPJ1cM-Jvp2xKo0abhnf_H-P0wkE",
        "jkt": "uzW0cY_yvjX-4HSUPJ1cM-Jvp2xKo0abhnf_H-P0wkE"
      }
    ]
  },
  {
    "agentId": "brynson_compliance_bot",
    "operator": "Brynson",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://brynsights.brynson.com",
    "directoryUrl": "https://brynsights.brynson.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "brynsights.brynson.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rLmf2BP4EQE5oTmti2FA-dQwsoRTBKKDhsJZNliNunE",
        "alg": "EdDSA",
        "kid": "lkZ9PQEO5hyTKZ2dAgKAdm-VROhJ7C8A1Fr1b0fW2nA",
        "jkt": "lkZ9PQEO5hyTKZ2dAgKAdm-VROhJ7C8A1Fr1b0fW2nA"
      }
    ]
  },
  {
    "agentId": "builtwith",
    "operator": "BuiltWith",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://builtwith.com",
    "directoryUrl": "https://builtwith.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "builtwith.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nZaI0TzCcLwX-8eZtgRNBXVzG8n-M0Ga8u6gh1TW5p8",
        "alg": "EdDSA",
        "jkt": "RJ-XBf5L58URkDwPTqvFM5HGZmLocn6K4KtylqoScuw"
      }
    ]
  },
  {
    "agentId": "bunbot",
    "operator": "Bun Network LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.bun.network",
    "directoryUrl": "https://bot.bun.network/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.bun.network"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-WNitzgcEINc5tCUQ6WNheOSU20WpdvjC8mLIyfGpJY",
        "alg": "EdDSA",
        "jkt": "t6h26AC-sop9kEvB2Q7RaY4ujtmzANQEOLtAW5iqhyU"
      }
    ]
  },
  {
    "agentId": "busybee_day",
    "operator": "BusyBee.Day",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://busybee.day",
    "directoryUrl": "https://busybee.day/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "busybee.day"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6mjfDC5_XPmjpn38sJKGjNuECue0CDa2n6sp6WJr-ew",
        "alg": "EdDSA",
        "kid": "VvXOPcbpioPYAUOg9auTO30me1jwhTZfaPRzz34MXEg",
        "nbf": 1794753256,
        "exp": 1798641256,
        "jkt": "VvXOPcbpioPYAUOg9auTO30me1jwhTZfaPRzz34MXEg"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Fz4rUCkLsl1CuxwF8H9KqrgOpH2NKD3N6O58zaukdpk",
        "alg": "EdDSA",
        "kid": "rV0T3tHN8fHin_Ww5Eocn4Aoox3C1O9uI1xOdv5xa0E",
        "nbf": 1792764956,
        "exp": 1796652956,
        "jkt": "rV0T3tHN8fHin_Ww5Eocn4Aoox3C1O9uI1xOdv5xa0E"
      }
    ]
  },
  {
    "agentId": "bytebriefbot",
    "operator": "ByteBrief",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bytebrief.ai",
    "directoryUrl": "https://bytebrief.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bytebrief.ai"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "L0xWSBziifCQBJC0cuVvV0gZAaacAF2Gtu5YartY2so",
        "alg": "EdDSA",
        "jkt": "vXvYwFXgxFXILKZbnOJeB_6hzLaBeyCfNe4VEFzBd4w"
      }
    ]
  },
  {
    "agentId": "c99bot",
    "operator": "Channel99",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.channel99.com",
    "directoryUrl": "https://bot.channel99.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.channel99.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "BMV4Dn0OGNamUSLc1T01VguUODWf7hAHisONw1CT45I",
        "alg": "EdDSA",
        "kid": "NIrrKdEHHTpQhnSL1EkgAgd_447wpnAQM0YGZANoMEM",
        "jkt": "NIrrKdEHHTpQhnSL1EkgAgd_447wpnAQM0YGZANoMEM"
      }
    ]
  },
  {
    "agentId": "capsulae",
    "operator": "Capsulae",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://capsulae.app",
    "directoryUrl": "https://capsulae.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "capsulae.app"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "CSFn91KRaMR2QjaGz7uJFFpAoNsTLMbpqeqsZP3jIX8",
        "alg": "EdDSA",
        "kid": "CruSHnc0htkX9-uQD4MUuH8kXqwAIgfJ7LHpGvlYLqU",
        "jkt": "CruSHnc0htkX9-uQD4MUuH8kXqwAIgfJ7LHpGvlYLqU"
      }
    ]
  },
  {
    "agentId": "caraone",
    "operator": "Cara Technologies",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://platform.caramedical.com",
    "directoryUrl": "https://platform.caramedical.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "platform.caramedical.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "FbAyQ94f_3prFhDHP4gJ7IneKShDkDwnFVvXf-TpRP8",
        "alg": "EdDSA",
        "jkt": "RdSdeKgE4hrBWwSyx4gY4Vv2IXrzyVzZREA48slJgTw"
      }
    ]
  },
  {
    "agentId": "careercornerbot",
    "operator": "CareerCorner",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://careercorner.ai",
    "directoryUrl": "https://careercorner.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "careercorner.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "37yd6J-GnDncne35yS4E7uigeeyE3FaP0-gCO48BeOY",
        "alg": "EdDSA",
        "kid": "hTzFJYs_JTgxiVPXr_ngs-b7SZ7lWejOMjH_-ZMiuwY",
        "jkt": "hTzFJYs_JTgxiVPXr_ngs-b7SZ7lWejOMjH_-ZMiuwY"
      }
    ]
  },
  {
    "agentId": "carejobsnowbot",
    "operator": "CareJobs.Now (O-mega Enterprise, Inc.)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://carejobs.now",
    "directoryUrl": "https://carejobs.now/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "carejobs.now"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fIo_JsRvc3szZ0IbC0cQX0qA0MsfVOMSPbkjzXMN4rc",
        "alg": "EdDSA",
        "jkt": "RVNVukZAVNI6qIQaoBFrdB5-szhtMAOuDN7HDb3vFnI"
      }
    ]
  },
  {
    "agentId": "carspyinfo",
    "operator": "CarSpy (carspy.co.nz)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.carspy.co.nz",
    "directoryUrl": "https://www.carspy.co.nz/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.carspy.co.nz"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "hbozjUartycKjzDT-d8nw_HNJT7PYsuIRF-avyFtdOc",
        "alg": "EdDSA",
        "jkt": "0ai31ljZ0aco1zTLOB7qEVcHa8gSBjomfvLl37jMPk8"
      }
    ]
  },
  {
    "agentId": "cartai_agentic_commerce_as_a_service",
    "operator": "CartAI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cartai.us",
    "directoryUrl": "https://cartai.us/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cartai.us"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "OA5HGGfPuD-AhUAzhI1vqJnOPM2M8qqvGxBlGJn7Wj4",
        "alg": "EdDSA",
        "kid": "JLLdCcE15G0jrMRXEl9gPHkC0MMRlF9WXPY8bcubmu4",
        "nbf": 1764547200,
        "exp": 1796083200,
        "jkt": "JLLdCcE15G0jrMRXEl9gPHkC0MMRlF9WXPY8bcubmu4"
      }
    ]
  },
  {
    "agentId": "cazadorofertas",
    "operator": "J&L Ofertas",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://jlprices.com",
    "directoryUrl": "https://jlprices.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "jlprices.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "w20PR9ucdQP65XiyI5tPZTbyb2_mYdgqRYfISo73nb0",
        "alg": "EdDSA",
        "jkt": "TO-cVoQkMUh2XSz69ZAbNc1zguSSOiIZebzBZ554Yr4"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EjmMiLBOHRtpbxGWE_xrQIJfqxTqN3GG57zodwdsdaA",
        "alg": "EdDSA",
        "jkt": "44liPbcYhAW517wPnfu7PYAKh0If3cf5YU_f8ZPAuIs"
      }
    ]
  },
  {
    "agentId": "centry_advisorai",
    "operator": "Centry Cognitive Capital",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.centry.capital",
    "directoryUrl": "https://www.centry.capital/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.centry.capital"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nuydyf9X1crMM6l_JvPKO7JEZo8aR1yZ5TB-u3Gmx8c",
        "alg": "EdDSA",
        "jkt": "ElOdNPJQODtmW-QqzaU5_cq8hh1V4lt01SrYL199NYk"
      }
    ]
  },
  {
    "agentId": "cerebro",
    "operator": "Cerebro Technologies, Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cerebro.one",
    "directoryUrl": "https://cerebro.one/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cerebro.one"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "channel3bot",
    "operator": "Channel3",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.trychannel3.com",
    "directoryUrl": "https://bot.trychannel3.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.trychannel3.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2PE0mog_nDpJ-jsflkPULvtO00YGfCLtUFY-HQVKY0k",
        "alg": "EdDSA",
        "kid": "N5WFufhphg6NMi9fmvhQXjD4lf8HyxplJWArtOxsgLA",
        "jkt": "N5WFufhphg6NMi9fmvhQXjD4lf8HyxplJWArtOxsgLA"
      }
    ]
  },
  {
    "agentId": "chatgpt_agent",
    "operator": "OpenAI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://chatgpt.com",
    "directoryUrl": "https://chatgpt.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "chatgpt.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "P_1c4SX6fCavDcq6FRegWcVvaOKsp_aXHPEN1FcKDIA",
        "alg": "EdDSA",
        "kid": "ArwjqcCqtA5oxEWkzXGC-To_0A9whHmajCHtfe8I9aY",
        "nbf": 1735689600,
        "exp": 1796566938,
        "jkt": "ArwjqcCqtA5oxEWkzXGC-To_0A9whHmajCHtfe8I9aY"
      }
    ]
  },
  {
    "agentId": "checkanysitebot",
    "operator": "CheckAnySite",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://checkanysite.com",
    "directoryUrl": "https://checkanysite.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "checkanysite.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "j88Un9viGBKQH41cq_4YoivdlG1kRN2yMmyGsDCOgVE",
        "alg": "EdDSA",
        "jkt": "vSawdE7lBN8pbhJP__29o8fhSl7tccbN8KMsBj8WGis"
      }
    ]
  },
  {
    "agentId": "churnzillaresearch",
    "operator": "Churnzilla (High-Key Adventures LLC)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://churnzillaclub.com",
    "directoryUrl": "https://churnzillaclub.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "churnzillaclub.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wqKWj85WBTQa524d2O3wKg0M87CJz6STS8yHZ1G-m_A",
        "alg": "EdDSA",
        "jkt": "CBpBqoslfjbBqkyhSVaZbY1nOpbJfIdrx8PPFNtv_kE"
      }
    ]
  },
  {
    "agentId": "circlininventorybot",
    "operator": "Circlin",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.circlin.dev",
    "directoryUrl": "https://bot.circlin.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.circlin.dev"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XfqFerT5TD1_Rp8Yv9k0TunKotb1EH4qN0dw6BJZxHo",
        "alg": "EdDSA",
        "jkt": "2Fgei_xfFPY5aLGw8n_KMijsgMzT3Q26e3B5gw7oEPA"
      }
    ]
  },
  {
    "agentId": "citationratebot",
    "operator": "CitationRate",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://suite.citationrate.com",
    "directoryUrl": "https://suite.citationrate.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "suite.citationrate.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "e39IuVU0g7iBGPVrNu0vqnXQpf0pMzEMCASzuztNNqE",
        "alg": "EdDSA",
        "jkt": "LUywo8F5-lvYAuARWnuU4kolTFyovesoY1Jnz25bfW0"
      }
    ]
  },
  {
    "agentId": "citesurgeauditbot",
    "operator": "CiteSurge",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://citesurge.com",
    "directoryUrl": "https://citesurge.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "citesurge.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2rZVICXVRzZY9bwfL60LclqnBj3gEAAYwvrVCbI2B_w",
        "alg": "EdDSA",
        "kid": "zJi_GZYlOcICLyARzMmbEou4sT_0mzIskrM4yWHEZxM",
        "nbf": 1795962139,
        "exp": 1796048539,
        "jkt": "zJi_GZYlOcICLyARzMmbEou4sT_0mzIskrM4yWHEZxM"
      }
    ]
  },
  {
    "agentId": "citeworthbot",
    "operator": "Caiged AI Limited",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://staging.citeworth.com",
    "directoryUrl": "https://staging.citeworth.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "staging.citeworth.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "PjpYX7NkYfM3-KD9RRZYbpWz9ABfVNv0p1R9tNJJi3E",
        "alg": "EdDSA",
        "jkt": "TjnvwZVT5mGg_ynTZ0o628f9CJg2kyugPnD8fTA6l2Y"
      }
    ]
  },
  {
    "agentId": "clapherebot",
    "operator": "ClapHere Co., Ltd.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.claphere.com",
    "directoryUrl": "https://www.claphere.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.claphere.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "TUAvh-BbCxicC2tHFBcdvvgKaiMRp-9-kdjgWQAvtGk",
        "alg": "EdDSA",
        "kid": "CXUMAnQQJCqbCbzmpqZ221pLIKeDbV7Nvr0_ohe-l1s",
        "nbf": 1785000000,
        "jkt": "CXUMAnQQJCqbCbzmpqZ221pLIKeDbV7Nvr0_ohe-l1s"
      }
    ]
  },
  {
    "agentId": "clawifibot",
    "operator": "ReARC Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://clawifi.dev",
    "directoryUrl": "https://clawifi.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "clawifi.dev"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "_6v2v206WHNzq-0SeI0oqGGplBDYaNgzN1kPj8S_owE",
        "alg": "EdDSA",
        "jkt": "_zx2lTaAPNICVPPhsPxH8yXtEa0NcEZGSn90xPPzHsY"
      }
    ]
  },
  {
    "agentId": "claz_org_search_bot",
    "operator": "Claz.org",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://claz.org",
    "directoryUrl": "https://claz.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "claz.org"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XTc_FLL5YOteSo0hIHJtJ3y-4XOqH6uAdepx-4SqZ5U",
        "alg": "EdDSA",
        "kid": "81evBaMSnUO7fYUu7IwQ4WZr_TQgu6UqZCm0wl0j0Bs",
        "jkt": "81evBaMSnUO7fYUu7IwQ4WZr_TQgu6UqZCm0wl0j0Bs"
      }
    ]
  },
  {
    "agentId": "clb_insight",
    "operator": "COLAB",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.clbinsight.com",
    "directoryUrl": "https://app.clbinsight.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.clbinsight.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "cledara_saas_management_agent",
    "operator": "Cledara",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://gerard.cledara.ai",
    "directoryUrl": "https://gerard.cledara.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "gerard.cledara.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "c0gKwWMn3w-C7fPcM2RKVvJfInvr953Mp3giLghfaL0",
        "alg": "EdDSA",
        "kid": "S1j_RrGXHaZLOKR1HoJfUbT6VYyrlin6tKVWd99R5z4",
        "jkt": "S1j_RrGXHaZLOKR1HoJfUbT6VYyrlin6tKVWd99R5z4"
      }
    ]
  },
  {
    "agentId": "clircymrubot",
    "operator": "MWT Cymru",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://clircymru.com",
    "directoryUrl": "https://clircymru.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "clircymru.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "B4YJn1FG_uC4TeWP8Tzj_SUFhbcV-CvgJDzz2U4C0fE",
        "alg": "EdDSA",
        "jkt": "9DBKY8n5fhfspUVq0-JlZMzzusvScNvHuhs6uU7hMsY"
      }
    ]
  },
  {
    "agentId": "cloudbizagent",
    "operator": "Cloudbiz LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.cloudbiz.com",
    "directoryUrl": "https://agent.cloudbiz.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.cloudbiz.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "DQrgQfA804E67-0bgeRZiDxYBTkE5wss2pt-V0ZnMC8",
        "alg": "EdDSA",
        "jkt": "IzE22DRdCkdK9ftBgRZYSp9qU1U9U-KVqYj06EDxVIM"
      }
    ]
  },
  {
    "agentId": "cloudflare_agent_readiness",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://web-bot-auth.chambers.cfdata.org",
    "directoryUrl": "https://web-bot-auth.chambers.cfdata.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "web-bot-auth.chambers.cfdata.org"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "K5jOpgf42qHs9GYfyHxs5dthqwbZyyFZnx6K8JqQNbU",
        "alg": "EdDSA",
        "jkt": "8Yf3Aa0P2pJ6KgC79Q9VGCk5IAXl5ayj4ttknHMlXOE"
      }
    ]
  },
  {
    "agentId": "cloudflare_ai_search",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://search.ai.cloudflare.com",
    "directoryUrl": "https://search.ai.cloudflare.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "search.ai.cloudflare.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WXR6pA5rD_4ZTOHW_plXaiZEpkNZpTRCJMDOjrQL78k",
        "alg": "EdDSA",
        "jkt": "pJpgX62TMLisTKcWD7sNN6BWehdmjWKwr144YZAnZ08"
      }
    ]
  },
  {
    "agentId": "cloudflare_browser_rendering",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://web-bot-auth.cloudflare-browser-rendering-085.workers.dev",
    "directoryUrl": "https://web-bot-auth.cloudflare-browser-rendering-085.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "web-bot-auth.cloudflare-browser-rendering-085.workers.dev"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pv_pTt9kUUO_1vl4JGNEdVo6r42LvuXDEwnZJGLFDq4",
        "alg": "EdDSA",
        "jkt": "QHrZVI7uYXBXsRaTTUojpmFG0UNelgU8-n5tmuRh08U"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "c-5EYjQKU5ZO3uIfQL8xdvb9RKSHJNcGFB9beEpx824",
        "alg": "EdDSA",
        "jkt": "3JVD-GUlusv36Msck-1m0nvGAwt3xBNNVIVqYe15CYU"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8znwZmIRuD6s4tQ54-OiPB32fY6k-XeyVsdU6aqFd_k",
        "alg": "EdDSA",
        "jkt": "WdHpbKqU_Xqe-C5zUhXY9yUAuggIzqebBWFV04NEcpc"
      }
    ]
  },
  {
    "agentId": "cloudflare_browser_rendering_crawler",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://web-bot-auth-crawl.cloudflare-browser-rendering-085.workers.dev",
    "directoryUrl": "https://web-bot-auth-crawl.cloudflare-browser-rendering-085.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "web-bot-auth-crawl.cloudflare-browser-rendering-085.workers.dev"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "v92S6d0Y4_HxHo_wEkdzPOBswdiycTymRwj8_asBRM4",
        "alg": "EdDSA",
        "jkt": "lFw0i-eAcdNBehkZXLCDuiMeqyZ7v34yTBBIkH0Lcak"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "H3knbp_JPMIxKlsAD51Ix2N9g4Xy1K7FDXMPCEmEjKQ",
        "alg": "EdDSA",
        "jkt": "zUMIbIQDlgwoDj8J9qKxsjSg4nLMzf2VPJ1sVY44Pjw"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qzsr8krDZW7G_kbZVE4HnxY2On4H6YE7dQhGBrwCGo4",
        "alg": "EdDSA",
        "jkt": "81Ku7CtB5v1xpRtVe7llUpDgM_iEdItlyU53z4U54HU"
      }
    ]
  },
  {
    "agentId": "cloudflare_browser_run_fedramp_high",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://web-bot-auth.rendering.fed.cfdata.org",
    "directoryUrl": "https://web-bot-auth.rendering.fed.cfdata.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "web-bot-auth.rendering.fed.cfdata.org"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "moxVrvAlpvwmUlR4_qaC6K4FiLPYv3F3Svi33VjMSMc",
        "alg": "EdDSA",
        "jkt": "DaWResK52_8tvrZCTVMXTjzxx1H50Ta6g7mQJi7uW4I"
      }
    ]
  },
  {
    "agentId": "cloudflare_crawler_fedramp_high",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://web-bot-auth-crawl.rendering.fed.cfdata.org",
    "directoryUrl": "https://web-bot-auth-crawl.rendering.fed.cfdata.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "web-bot-auth-crawl.rendering.fed.cfdata.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "A3iNzTvqG0XdNBY1yJf28EhZ4htffsSs_amAMDq6MVs",
        "alg": "EdDSA",
        "jkt": "3vMG0sc_ADcGn3YmAwdZDLzJ_Okq0Sufc4RloVn4P0E"
      }
    ]
  },
  {
    "agentId": "cloudflare_customerslo_prober",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot-auth-worker-staging.product-sre.workers.dev",
    "directoryUrl": "https://bot-auth-worker-staging.product-sre.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot-auth-worker-staging.product-sre.workers.dev"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "lcefZTTXNW-mk5fiFzGLjb8phzReChborBjZqiGYcaY",
        "alg": "EdDSA",
        "kid": "XDj4xR4EBJ9RrM9TtXSD1uNVPsbuf8Guk4cPpsmHuOo",
        "jkt": "XDj4xR4EBJ9RrM9TtXSD1uNVPsbuf8Guk4cPpsmHuOo"
      }
    ]
  },
  {
    "agentId": "cloudflare_customerslo_prober_2",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot-auth-worker.product-sre.workers.dev",
    "directoryUrl": "https://bot-auth-worker.product-sre.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot-auth-worker.product-sre.workers.dev"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Eg_RsB0BnkVufUrlZhnhAWs3PYJPJCIVEPFtJhM6xCs",
        "alg": "EdDSA",
        "kid": "2xx8ljYkjOyRzUmxTx9F9mpIVbB6QXNCPZYMMv9h3y4",
        "jkt": "2xx8ljYkjOyRzUmxTx9F9mpIVbB6QXNCPZYMMv9h3y4"
      }
    ]
  },
  {
    "agentId": "cloudflare_radar_url_scanner",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://web-bot-auth-directory.radar-cfdata-org.workers.dev",
    "directoryUrl": "https://web-bot-auth-directory.radar-cfdata-org.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "web-bot-auth-directory.radar-cfdata-org.workers.dev"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "cloudflare_robots_api",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://9ae614b6-fb5a-4549-8d3e-448628101e49.wba-bots.ai-audit.cfdata.org",
    "directoryUrl": "https://9ae614b6-fb5a-4549-8d3e-448628101e49.wba-bots.ai-audit.cfdata.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "9ae614b6-fb5a-4549-8d3e-448628101e49.wba-bots.ai-audit.cfdata.org"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "FNsEKaxF19YdT1eOcUGKVbh_ZquydQb-CFCt6SitC64",
        "alg": "EdDSA",
        "kid": "advbYyJPHCWsOt3j4S9wq5YVscw2KaqQapjJGJcu3pY",
        "jkt": "advbYyJPHCWsOt3j4S9wq5YVscw2KaqQapjJGJcu3pY"
      }
    ]
  },
  {
    "agentId": "cloudflare_web_scanner",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://d7c111cd-310f-45a1-bf94-1d7619c74a04.wba-bots.ai-audit.cfdata.org",
    "directoryUrl": "https://d7c111cd-310f-45a1-bf94-1d7619c74a04.wba-bots.ai-audit.cfdata.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "d7c111cd-310f-45a1-bf94-1d7619c74a04.wba-bots.ai-audit.cfdata.org"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "iWhaldG8OgfiKyYA_G11x1qdzasuY-k7mT8ziw7ycDA",
        "alg": "EdDSA",
        "kid": "6FX2t9BaDwQmAV6Yi3sTJ-DyDkmVWLPnuhtT69AG8W0",
        "jkt": "6FX2t9BaDwQmAV6Yi3sTJ-DyDkmVWLPnuhtT69AG8W0"
      }
    ]
  },
  {
    "agentId": "cloudsurf",
    "operator": "Shopify",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cloudsurf.shopify.io",
    "directoryUrl": "https://cloudsurf.shopify.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cloudsurf.shopify.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "_mZvmEPs-SUMyQuDwZ6su-slLq-dLATKZOBmhOrAHh4",
        "alg": "EdDSA",
        "kid": "ytpCrk8u74NJ08SQepVrOmovFBEXUZPq7Nv8FCg_Qdw",
        "jkt": "ytpCrk8u74NJ08SQepVrOmovFBEXUZPq7Nv8FCg_Qdw"
      }
    ]
  },
  {
    "agentId": "cmbot",
    "operator": "CM.com",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cmbot.cm.com",
    "directoryUrl": "https://cmbot.cm.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cmbot.cm.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "h2p3M6ThBJ-i1Z4CsVmzNWIRFp8NyxHD7jmy99ELqms",
        "alg": "EdDSA",
        "jkt": "onlT-mGOzonouFJr9coO93zedXoad3etIhoi8m3M3aw"
      }
    ]
  },
  {
    "agentId": "codebot",
    "operator": "CODE",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://usecode.ai",
    "directoryUrl": "https://usecode.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "usecode.ai"
    ],
    "category": "ai_agent",
    "keys": []
  },
  {
    "agentId": "codetoshipauditbot",
    "operator": "Codetoship",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.codetoship.com",
    "directoryUrl": "https://api.codetoship.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.codetoship.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ZPcl8xOI5v01wP9FtjIMtRjPPD9LqvSsPsAbgA37F1w",
        "alg": "EdDSA",
        "jkt": "cW0cdPXnkkojPFx0Mcr9EZRElLExtWC-Y7amOppW3DY"
      }
    ]
  },
  {
    "agentId": "coffeecatalogue",
    "operator": "wanted.coffee",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://wanted.coffee",
    "directoryUrl": "https://wanted.coffee/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "wanted.coffee"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "c6IsWSpFK5zwL3mDH4X93MYr_qJiYxQUNkhg8Kwcyfc",
        "alg": "EdDSA",
        "jkt": "l_cw3qimT5hpZLEEbVlDd_s9AAvp0UcmM2o-SFJskno"
      }
    ]
  },
  {
    "agentId": "comentr_curator",
    "operator": "Comentr",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.comentr.com",
    "directoryUrl": "https://www.comentr.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.comentr.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "DIr_McXdKQqbJgQfnFuer-YNKyQLgiIwnUwPhIWFPck",
        "alg": "EdDSA",
        "jkt": "3jxdjeVt5dJMqdCIXdFNrcF5M5hgZ9ZXBzJ3vR51CRg"
      }
    ]
  },
  {
    "agentId": "commercegeekbot",
    "operator": "Commerce Geek",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://commercegeek.com",
    "directoryUrl": "https://commercegeek.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "commercegeek.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "k-91pA7EJ4mVhKRegnyxLd1hrdrpPcifO15RMq37iRQ",
        "alg": "EdDSA",
        "jkt": "w-RAvJiXfsPhUgmxWQtSWsuVCllfnRxqcIReB6I77Lo"
      }
    ]
  },
  {
    "agentId": "composal_verify",
    "operator": "Composal",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://composal.ai",
    "directoryUrl": "https://composal.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "composal.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "_MWdO3cCq2VXTUGyTJb4sqeGI-KDlcu85Vos5nwAEms",
        "alg": "EdDSA",
        "jkt": "VTxaCm6ZDubSFYL-lfojhlyWNI9xUioXzeMd38snEwE"
      }
    ]
  },
  {
    "agentId": "condu_id_egress",
    "operator": "xPro Web3",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://condu.id",
    "directoryUrl": "https://condu.id/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "condu.id"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "m3E-5sVXuLjBRWf8lhGAl7SL25EzRGr0JedBypJh5yo",
        "alg": "EdDSA",
        "jkt": "oFNqVNAeVJ4FLmtzz9W1ZL_GssM10QatDEkVHwpe02U"
      }
    ]
  },
  {
    "agentId": "conquestbot",
    "operator": "Conquest Cars Canada Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.conquestcars.ca",
    "directoryUrl": "https://bot.conquestcars.ca/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.conquestcars.ca"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GZPbXcHqIrcNQ8sGr9Nw5-vWfJDpHvp8txpDBili7Lo",
        "alg": "EdDSA",
        "jkt": "7932nw3CxmVchiwxVs0A607pQRAzeef3tCXF4-lu1U8"
      }
    ]
  },
  {
    "agentId": "consentcheck",
    "operator": "ConsentCheck",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://consentcheck.site",
    "directoryUrl": "https://consentcheck.site/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "consentcheck.site"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "29U8yigrx0mJez-nTUIxBefs-y4fOhqC0V4rHmZokNw",
        "alg": "EdDSA",
        "kid": "g3OPl1RjI2iaP58UPlDm91w3hAh8y9lHidesGxFuqMw",
        "jkt": "g3OPl1RjI2iaP58UPlDm91w3hAh8y9lHidesGxFuqMw"
      }
    ]
  },
  {
    "agentId": "consultorsinapxe",
    "operator": "sinapxe.com",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://consultor.sinapxe.com",
    "directoryUrl": "https://consultor.sinapxe.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "consultor.sinapxe.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rC5_sfm3E6GvrUZeRpNBeyNQGhvS8BgnZqHuSixMV30",
        "alg": "EdDSA",
        "kid": "SKeazL2Xff4TxXcS3w3h5HO3ZeJFi648MDiAE0ekxSg",
        "jkt": "SKeazL2Xff4TxXcS3w3h5HO3ZeJFi648MDiAE0ekxSg"
      }
    ]
  },
  {
    "agentId": "contentmonkbot",
    "operator": "ContentMonk",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://answers.contentmonk.io",
    "directoryUrl": "https://answers.contentmonk.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "answers.contentmonk.io"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "khySwBrA_pZyhdQKPp5WEGN_UidrpIzU6XSFs_jRHG0",
        "alg": "EdDSA",
        "jkt": "C1vwM_8lRQg8u1qxf2WUbPhJrLK0ZV-OWixy8rzgK0Y"
      }
    ]
  },
  {
    "agentId": "context7_crawler",
    "operator": "Upstash",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://context7.com",
    "directoryUrl": "https://context7.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "context7.com"
    ],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "contrie",
    "operator": "Contrie",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.contrie.com",
    "directoryUrl": "https://www.contrie.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.contrie.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "lc_lVJwtnnPlihz81eGcqHWx2_FjHuMOPdlugNTLpkE",
        "alg": "EdDSA",
        "kid": "8DVEqM4Rb8YhC-GfK7HQDZphVXO_cL2xYWhfgWeF2xo",
        "jkt": "8DVEqM4Rb8YhC-GfK7HQDZphVXO_cL2xYWhfgWeF2xo"
      }
    ]
  },
  {
    "agentId": "coolncampbot",
    "operator": "Cool'n Camp",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bo.test.coolncamp.com",
    "directoryUrl": "https://bo.test.coolncamp.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bo.test.coolncamp.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2LnQ5sTVo1a537d8o5bFEHkorapVKRZAceSc1VUmU9w",
        "alg": "EdDSA",
        "jkt": "Lq3O0izsyVqtC5OwrzdRgU5noXri2YfcjmyYzXuv91w"
      }
    ]
  },
  {
    "agentId": "coralbay_intelligence",
    "operator": "CoralBay.UK",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://coralbay.uk",
    "directoryUrl": "https://coralbay.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "coralbay.uk"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "countloyal_audit_reader",
    "operator": "Countloyal",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://countloyal.com",
    "directoryUrl": "https://countloyal.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "countloyal.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6gViYm6YPcwJ1fHtrTjBOc-NbLRU-4eSHLYsqWwwlMs",
        "alg": "EdDSA",
        "jkt": "Bi-xJK6far8pgZgD8YHT-PePH6tEdP8gi1mb5zNS66w"
      }
    ]
  },
  {
    "agentId": "cra_traceview",
    "operator": "Charles River Associates",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cra-traceview.com",
    "directoryUrl": "https://cra-traceview.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cra-traceview.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "crawlcheck",
    "operator": "VSNARY",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawlcheck.io",
    "directoryUrl": "https://crawlcheck.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawlcheck.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Ny5tAiGdpyVWTm64G1_0g_sTo4ocLL7kqjZ6cK7G5KM",
        "alg": "EdDSA",
        "kid": "hcIAczGf-8EFBnkunmZlvFWnD2nHHeHeC9cM4BTiBVo",
        "nbf": 1789158247,
        "jkt": "hcIAczGf-8EFBnkunmZlvFWnD2nHHeHeC9cM4BTiBVo"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5TmKCOx0TTHepq7HwyXBHvGQpVCSBd2lV8cLzYVqFxQ",
        "alg": "EdDSA",
        "kid": "1hHmE3fo1rg5Ig70wuFtJ5wBc7G-sUTgUJkxyPWFRps",
        "nbf": 1791642323,
        "jkt": "1hHmE3fo1rg5Ig70wuFtJ5wBc7G-sUTgUJkxyPWFRps"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ywVn0kaax1q5FWBg94e_8ZV5THQ41ydJwHiIus0uUVg",
        "alg": "EdDSA",
        "kid": "NP5GewowKgJmU_ITSisKu-0ZFpvAL1ov86KDXIFmecw",
        "nbf": 1791655138,
        "jkt": "NP5GewowKgJmU_ITSisKu-0ZFpvAL1ov86KDXIFmecw"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "9D4KKgcLUxe8CkTNJ7yfZLsSb8v_a0-9FnKODxtl-2c",
        "alg": "EdDSA",
        "kid": "AqR_NNfBCBE0A_KXkQ86yrLAHiC-JbA5Df0BSV1PIEU",
        "nbf": 1791655245,
        "jkt": "AqR_NNfBCBE0A_KXkQ86yrLAHiC-JbA5Df0BSV1PIEU"
      }
    ]
  },
  {
    "agentId": "crawler_key",
    "operator": "Proximic (Comscore)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler-key.proximic.com",
    "directoryUrl": "https://crawler-key.proximic.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler-key.proximic.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "n0i-4ZOQ4rL_cXRA729bruuTCsWIVkdzyEtVd3voTR0",
        "alg": "EdDSA",
        "jkt": "QDC6-vlwAD4yD6YreMqPjiLIm3bXFFja_VHGL5Qa71E"
      }
    ]
  },
  {
    "agentId": "creativestyle_agentic_readiness_check",
    "operator": "creativestyle",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.agentic-commerce.report",
    "directoryUrl": "https://www.agentic-commerce.report/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.agentic-commerce.report"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QRD4sFYSr1rorJOWw4M6JQ_sSgRGRf1MBCuWsW5vBtE",
        "alg": "EdDSA",
        "kid": "DCiMDLse4DKV64JNMDYvwf3lz_L_ElOvJZqhJjvWP3c",
        "jkt": "DCiMDLse4DKV64JNMDYvwf3lz_L_ElOvJZqhJjvWP3c"
      }
    ]
  },
  {
    "agentId": "credscapebot",
    "operator": "CredScape",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://credscape.io",
    "directoryUrl": "https://credscape.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "credscape.io"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gUlzdMK3HMoBGJ9homviWXCOcQKiCAziEgfXWStr8A0",
        "alg": "EdDSA",
        "kid": "dSth_DOZ9hDz7qvM-kAbsDsk7J-A0Jcux91Zsgh_tKU",
        "jkt": "dSth_DOZ9hDz7qvM-kAbsDsk7J-A0Jcux91Zsgh_tKU"
      }
    ]
  },
  {
    "agentId": "crevio_agent",
    "operator": "Crevio",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crevio.co",
    "directoryUrl": "https://crevio.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crevio.co"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "iOf6z04uU4HbPcI4EnlKaqb8IVT59icSmURr48-YIHM",
        "alg": "EdDSA",
        "kid": "0gSROrNxhdSM2w03fzG-A5WSMZeY05_3DSETPEhCcfc",
        "nbf": 1787356800,
        "exp": 1796566944,
        "jkt": "0gSROrNxhdSM2w03fzG-A5WSMZeY05_3DSETPEhCcfc"
      }
    ]
  },
  {
    "agentId": "cro_metrics_agent_readiness_test_agent",
    "operator": "Cro Metrics",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent-ready.crometrics.com",
    "directoryUrl": "https://agent-ready.crometrics.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent-ready.crometrics.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dvVxFdIY0t6qqVh6-s6QqcTEafiWvjv1aMahPD5d0ME",
        "alg": "EdDSA",
        "jkt": "eb_bThwr-1DiIVc4TTnxEPoJQyWFdS0-eA7Z9mspOxQ"
      }
    ]
  },
  {
    "agentId": "crowbot",
    "operator": "Unit 203 Technologies Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://botcrow.com",
    "directoryUrl": "https://botcrow.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "botcrow.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dGrgOUHmVakRUVYTO-md4QuLKpJqupU7jCPSsFzZ0F8",
        "alg": "EdDSA",
        "kid": "fSvxFrZ2WXNzzHCnHysZ5dlwI7KySJIY8yH1My8sh-0",
        "jkt": "fSvxFrZ2WXNzzHCnHysZ5dlwI7KySJIY8yH1My8sh-0"
      }
    ]
  },
  {
    "agentId": "cur8bot",
    "operator": "Untangle Software Limited",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cur8search.com",
    "directoryUrl": "https://cur8search.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cur8search.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "FtVc3a0vHY7U98-llSdoxr4NLDAp9DEOBPWINiUuyQA",
        "alg": "EdDSA",
        "jkt": "jLLRZmY021K9qeaxPy_5Z71ctOmi8yEQy_fYUM8f-zM"
      }
    ]
  },
  {
    "agentId": "curlshot",
    "operator": "MEDIAPRONET SRL",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://curlshot.com",
    "directoryUrl": "https://curlshot.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "curlshot.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "mkuh5Kn1meATW0eXPMZ0mozhDZY-65p4UQbegMuckM0",
        "alg": "EdDSA",
        "jkt": "rte1TKPIyhyTIJHbZ5pGdmwbTTpvqii1-t8fEWqJeAA"
      }
    ]
  },
  {
    "agentId": "cybaa_bot",
    "operator": "Unknown",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cybaa.io",
    "directoryUrl": "https://cybaa.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cybaa.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zVzlkDmv4ydj1pha6qHlrnOi2f06S2kLxE_9xXw9vyY",
        "alg": "EdDSA",
        "kid": "Nk3dlwIepZGCY8teO7tVqSrd686jSDcquLIC08Lyl6c",
        "jkt": "Nk3dlwIepZGCY8teO7tVqSrd686jSDcquLIC08Lyl6c"
      }
    ]
  },
  {
    "agentId": "cyvorebot",
    "operator": "Cyvore",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cyvore.com",
    "directoryUrl": "https://cyvore.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cyvore.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8zDbDBW84phcvNb1XknquM486Pmsb5md1xUbaTZSllQ",
        "alg": "EdDSA",
        "jkt": "QOsR7dsPScwy1U4BTj3YaVSup1BJMrjag2_LZGg60z8"
      }
    ]
  },
  {
    "agentId": "d5s_agent",
    "operator": "d5s",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.eu.d5s.tech",
    "directoryUrl": "https://api.eu.d5s.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.eu.d5s.tech"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "eeWW1YEzEP40x6xSAVk-duegVQ97HK1ASZVkYhj9AlY",
        "alg": "EdDSA",
        "jkt": "gSqDc24hhR_K--I8EEqjHT1cUIbwIIM59a1beZTd50Q"
      }
    ]
  },
  {
    "agentId": "dahliaaddictbot",
    "operator": "Sanditon Ventures LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dahliaaddict.com",
    "directoryUrl": "https://dahliaaddict.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dahliaaddict.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "dailylaxdealsbot",
    "operator": "Ninth Story Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dailylaxdeals.com",
    "directoryUrl": "https://dailylaxdeals.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dailylaxdeals.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "AQMzxKnCm8iUY64tkC0rW2vM62mmjHmHzTdyW7ImmAw",
        "alg": "EdDSA",
        "jkt": "JOwA-y4oXMDx8I9-XilYL-c767FDrL62tCx00Lt7sJc"
      }
    ]
  },
  {
    "agentId": "daisbot",
    "operator": "Dependable AI Solutions",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://findbusiness.ai",
    "directoryUrl": "https://findbusiness.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "findbusiness.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qumNCyQ8Rg2V221pUibKSKoJ_dkvbP_IZX7_Y7bUjG0",
        "alg": "EdDSA",
        "jkt": "G9AjSpUKeX56ipk7d0LP_zOjGduwuVFCT0yrceB6jMM"
      }
    ]
  },
  {
    "agentId": "daric_web_bot_auth",
    "operator": "Cloudflare Privacy Edge Team",
    "trustScope": "exact_uri",
    "canonicalAgentUri": "https://bots-directory.cfdata.org/api/bots/2958",
    "directoryUrl": "https://bots-directory.cfdata.org/api/bots/2958",
    "directoryHosts": [],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "daric2",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://9ed846ee-31d6-4dc7-be9c-c57d769a68c8.wba-bots.ai-audit.cfdata.org",
    "directoryUrl": "https://9ed846ee-31d6-4dc7-be9c-c57d769a68c8.wba-bots.ai-audit.cfdata.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "9ed846ee-31d6-4dc7-be9c-c57d769a68c8.wba-bots.ai-audit.cfdata.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "razC22IStXQm80arft6wXnzvMnI0mQIj28rsCVMFpFc",
        "alg": "EdDSA",
        "kid": "hXHNCbkaiPjCX1v8BHg3WPflqfuYv9k1iDyzsw55Xck",
        "jkt": "hXHNCbkaiPjCX1v8BHg3WPflqfuYv9k1iDyzsw55Xck"
      }
    ]
  },
  {
    "agentId": "daric3",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fce34b5f-e942-453c-8203-efa46f63136e.wba-bots.ai-audit.cfdata.org",
    "directoryUrl": "https://fce34b5f-e942-453c-8203-efa46f63136e.wba-bots.ai-audit.cfdata.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fce34b5f-e942-453c-8203-efa46f63136e.wba-bots.ai-audit.cfdata.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "x9XUK_a7BFCHg7q8wYoLRGSjBr5zz8SOOHdeMk3mww8",
        "alg": "EdDSA",
        "kid": "3-fK-8m5nysbc9ouiriwHrGw4lPYE-hVAvAuAUIToT0",
        "jkt": "3-fK-8m5nysbc9ouiriwHrGw4lPYE-hVAvAuAUIToT0"
      }
    ]
  },
  {
    "agentId": "daric4",
    "operator": "Cloudflare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://9183a4a8-5a53-4cb3-8d59-16ae94b9f950.wba-bots.ai-audit.cfdata.org",
    "directoryUrl": "https://9183a4a8-5a53-4cb3-8d59-16ae94b9f950.wba-bots.ai-audit.cfdata.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "9183a4a8-5a53-4cb3-8d59-16ae94b9f950.wba-bots.ai-audit.cfdata.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "IK7S7w0wfHzYNoDqBe1YW__Ds5EsV7rctgfbxGVgnqA",
        "alg": "EdDSA",
        "kid": "LfC8vGUKgwhB38MngPVa1e6_kiDMi9EHVdaB8UsPx50",
        "jkt": "LfC8vGUKgwhB38MngPVa1e6_kiDMi9EHVdaB8UsPx50"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "9rstGvSoSsbgPPnCKpmoVsrbqxbI_5ombkUXNBG2pf4",
        "alg": "EdDSA",
        "kid": "AvP03CkiG2Js4wVQISdNqFgz4iYMcdTwBA8CaDOalMs",
        "jkt": "AvP03CkiG2Js4wVQISdNqFgz4iYMcdTwBA8CaDOalMs"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uu9UY_2ryxmHjlXqCqXzevL4wO8Jm64_AC-dil2N6rc",
        "alg": "EdDSA",
        "kid": "NtnM9snP9whB2DBsByRs8P5YnO8yAEt9GaKoXAI1gtM",
        "jkt": "NtnM9snP9whB2DBsByRs8P5YnO8yAEt9GaKoXAI1gtM"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "I5teGhbFqo9wYu0otmXSkJ4xvMC4Rq4FIV2AI7cmFv0",
        "alg": "EdDSA",
        "kid": "yZ1WimZ5j9PiQxaWFK5geEbYhR6sPydaCMZtlqNv3lU",
        "jkt": "yZ1WimZ5j9PiQxaWFK5geEbYhR6sPydaCMZtlqNv3lU"
      }
    ]
  },
  {
    "agentId": "dataedge",
    "operator": "Nexa Equity",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.nexaequity.app",
    "directoryUrl": "https://crawler.nexaequity.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.nexaequity.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "jXUbp2MjapxylAq6NEz6NcDjaktCqjK41ONiocNBkY4",
        "alg": "EdDSA",
        "jkt": "lrb-10OmvyxAcvp8bXetfZmOOdLj6UZsLxmeN9C5C44"
      }
    ]
  },
  {
    "agentId": "datajarbot",
    "operator": "Datajar",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://datajar.co",
    "directoryUrl": "https://datajar.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "datajar.co"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2TkTN8btlF_At640-a3wPaUbkz23mFDzOZgirlHtLwE",
        "alg": "EdDSA",
        "jkt": "51CKR7xKCwpBi11DfHVrKtRL9vxjyqE3bVZM28TGjMw"
      }
    ]
  },
  {
    "agentId": "dayposter",
    "operator": "Dayposter",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dayposter.com",
    "directoryUrl": "https://dayposter.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dayposter.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "w9zrmZneWVymB9FoHYUuqxuUHKEbGgJ1rrqCHfVDUaI",
        "alg": "EdDSA",
        "jkt": "oVfJGyDoVwqKR4qMkaly4pm6p1DozJ_YyBu3-MoMuVM"
      }
    ]
  },
  {
    "agentId": "dchub_monitor",
    "operator": "DC Hub",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dchub.cloud",
    "directoryUrl": "https://dchub.cloud/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dchub.cloud"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RjjmAIzLsm-kQe4LlxY8KcnVFfhnZFaY7HnmRRiezXc",
        "alg": "EdDSA",
        "jkt": "MrZkawFcI0yLj5LsP6Y0YV2jYQC31Qmm_XZg5bN0Woo"
      }
    ]
  },
  {
    "agentId": "dd_auditbot",
    "operator": "Digital Dominator",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://digitaldominator.net",
    "directoryUrl": "https://digitaldominator.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "digitaldominator.net"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fxzhd0EXkVOPW0aXODahLT0dXsHs-5pmhpp8OrHyEZ4",
        "alg": "EdDSA",
        "jkt": "1dvmD0rh9-BBUspAL9mlZixN03xRNSfUZdvxgAyoKSo"
      }
    ]
  },
  {
    "agentId": "dealercitedaudit",
    "operator": "DealerCited",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dealercited.ai",
    "directoryUrl": "https://dealercited.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dealercited.ai"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "dealerdataone_crawler",
    "operator": "Dealer Data One",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cc.dealerdata.one",
    "directoryUrl": "https://cc.dealerdata.one/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cc.dealerdata.one"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "X5RB0JuOSMiyErzknUbOAGxRfWBLjiarweuVC6pn7uA",
        "alg": "EdDSA",
        "jkt": "3vWIJnpZfC9-9Jn2mz2od_gSWeDIa4cBvPK15e_aHDY"
      }
    ]
  },
  {
    "agentId": "dealerhandshakebot",
    "operator": "Dealer Handshake Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.platform.dealerhandshake.com",
    "directoryUrl": "https://api.platform.dealerhandshake.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.platform.dealerhandshake.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "h_FOujJxox8kaceN_riWexYeqcq6-8X18yJ8od470Yk",
        "alg": "EdDSA",
        "jkt": "krGqEyWWler0OGGfK9uqcuXAhHSY3YNcsnB2s1kn-7I"
      }
    ]
  },
  {
    "agentId": "deepsahelbot",
    "operator": "Deep Sahel",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://deepsahel.com",
    "directoryUrl": "https://deepsahel.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "deepsahel.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oir33cKguDQ_zcW6Di5KVCbM--sTWzBp6wtQffUfcMM",
        "alg": "EdDSA",
        "jkt": "p3-dANThcFPUuW8ulpvMkSAy1BLrZi-sRjNvjaBZUIM"
      }
    ]
  },
  {
    "agentId": "deepspiderbot",
    "operator": "DeepSpider.ai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.deepspider.ai",
    "directoryUrl": "https://app.deepspider.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.deepspider.ai"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "LEFDq2Zbo3plR2kkxOLNkLr4opL1j_TgVamtUnMNPdM",
        "alg": "EdDSA",
        "jkt": "zlByPHqKdo1qRzv1U3f_FCwiCoJ4tTYmOvPpjMxB9qM"
      }
    ]
  },
  {
    "agentId": "dentalpresence_audit_bot",
    "operator": "DentalPresence",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dentalpresence.in",
    "directoryUrl": "https://dentalpresence.in/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dentalpresence.in"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oWOvpQNAL2kWfDFi_Wid0lPfHgNoiIb0Am3MyH_3REI",
        "alg": "EdDSA",
        "jkt": "Ag8iPHdIQ_awiqHF4SgEDDWHFMr8K3VA_pGCTHFSoxQ"
      }
    ]
  },
  {
    "agentId": "desearchbot",
    "operator": "Desearch",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.desearch.ai",
    "directoryUrl": "https://www.desearch.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.desearch.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "DvIuKPszkPPKThhErtTKvDcNr-tCxpjNpQG7L6LxCcc",
        "alg": "EdDSA",
        "kid": "SIH21WRtn5LqTl8zoecrtqPzvQko6jb7RDh21IMjbwU",
        "jkt": "SIH21WRtn5LqTl8zoecrtqPzvQko6jb7RDh21IMjbwU"
      }
    ]
  },
  {
    "agentId": "devotebot",
    "operator": "Devote Democracy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.devotedemocracy.com",
    "directoryUrl": "https://www.devotedemocracy.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.devotedemocracy.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "12hDKZZbbB0vqrSDQDZM7nSa1YIP0U9pMa8bWBHUlY0",
        "alg": "EdDSA",
        "kid": "okxQsNcSL3MjBqBFoLIV3rk5S6C1c11rPBXENtL6Klg",
        "jkt": "okxQsNcSL3MjBqBFoLIV3rk5S6C1c11rPBXENtL6Klg"
      }
    ]
  },
  {
    "agentId": "diapstash_price_tracking",
    "operator": "DStash Foundation",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://diapstash.com",
    "directoryUrl": "https://diapstash.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "diapstash.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "cjS1NLNJhvG4KPYpa_PaRwk_gH15dzxqUDyhGLSc0LI",
        "alg": "EdDSA",
        "jkt": "CQhQMqJIBmnHJ9jmjFDZ8JEmRqRMUOWczIAiBmnP7yw"
      }
    ]
  },
  {
    "agentId": "diastrabot",
    "operator": "Diastra LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://diastra.app",
    "directoryUrl": "https://diastra.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "diastra.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yic1VpxkGVaFzV_fmVCXV1NWOiZpWFEwE586FJ3kLGk",
        "alg": "EdDSA",
        "jkt": "Uu03T39DI9EKwHeNql9uSF9MMZoLRpkKJxsxJfvhzNw"
      }
    ]
  },
  {
    "agentId": "dibs",
    "operator": "Dibs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.dibsirl.com",
    "directoryUrl": "https://api.dibsirl.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.dibsirl.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GDqbHfOjMtwjB-8GWITay5X4l0aSgtpE4VkRZKfjSVM",
        "alg": "EdDSA",
        "jkt": "tay9FGT7gv001nkstO3e8fSGHFvhuwRiC4IAe-pjk4o"
      }
    ]
  },
  {
    "agentId": "dinteligentbot",
    "operator": "Dinteligent",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dinteligent.ro",
    "directoryUrl": "https://dinteligent.ro/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dinteligent.ro"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "aRl8hT2Z1nFYXKlGXYbgc4B8jYDa5hgeAKcDHwpf-L8",
        "alg": "EdDSA",
        "kid": "uVWsOI6IHozHz0DdeBCeOiTLg9YvJve1WkQE2JvpKV0",
        "jkt": "uVWsOI6IHozHz0DdeBCeOiTLg9YvJve1WkQE2JvpKV0"
      }
    ]
  },
  {
    "agentId": "directindexbot",
    "operator": "The Direct Index",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://directindex.org",
    "directoryUrl": "https://directindex.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "directindex.org"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "t9W0AeKKaklWbaDq2bLHaMuIwXZdoc5esDC9ywzr2RU",
        "alg": "EdDSA",
        "jkt": "oGuwSufyC2bJq7jLPmAGh3Bu6llcO76FzDyACjHNbbI"
      }
    ]
  },
  {
    "agentId": "directoriesbot",
    "operator": "Prosvita",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://directories.prosvita.io",
    "directoryUrl": "https://directories.prosvita.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "directories.prosvita.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "mkhqbJ_KnJPNikLyOQWV-OfZZcRJEszblWbBqeotBW8",
        "alg": "EdDSA",
        "kid": "LxO8V1TZkoV3edjw4KHieLi-gBtmDhu3wGwmcOnry_w",
        "jkt": "LxO8V1TZkoV3edjw4KHieLi-gBtmDhu3wGwmcOnry_w"
      }
    ]
  },
  {
    "agentId": "discophilebot",
    "operator": "The Discophile",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://thediscophile.com",
    "directoryUrl": "https://thediscophile.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "thediscophile.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "NK1iZZIURMFy3GoOZ6lV2EUaaH3Pa6BaDDxtNd0sv98",
        "alg": "EdDSA",
        "jkt": "iG7W68BZ5tSShEH0qDaywlrFBksSNo0YH_mWG3zc-0Y"
      }
    ]
  },
  {
    "agentId": "dnsnifferbot",
    "operator": "DNSniffer",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dnsniffer.com",
    "directoryUrl": "https://dnsniffer.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dnsniffer.com"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "docbeatbot",
    "operator": "DocBeat",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://docbeat.ai",
    "directoryUrl": "https://docbeat.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "docbeat.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "r4Vv0mn8FxQEbM2syQX34yoeaxmA_F-gu8bUdyw7WYA",
        "alg": "EdDSA",
        "kid": "8-Qbowcpuh7a6lmCbvuNb3GFv0aHfeRH2ACbK8Dce-c",
        "jkt": "8-Qbowcpuh7a6lmCbvuNb3GFv0aHfeRH2ACbK8Dce-c"
      }
    ]
  },
  {
    "agentId": "drift_agent",
    "operator": "Drift Security",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.driftsecurity.ai",
    "directoryUrl": "https://api.driftsecurity.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.driftsecurity.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Cn976PcYUsc28EaZVuHiJ_F8P1K_TJOtoROBTT3GhmI",
        "alg": "EdDSA",
        "jkt": "zAKRTa-_bEAOAXhxcYCtjTVHiSklXnxCtaMkNv-2fzg"
      }
    ]
  },
  {
    "agentId": "dropsignal",
    "operator": "Dropsignal",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dropsignal.co",
    "directoryUrl": "https://dropsignal.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dropsignal.co"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "IW4-Q9jJ4u_72eqhCYOQWB08Iy0Ks0jDstGHRy4xPu8",
        "alg": "EdDSA",
        "kid": "SYijVVM_SDYKOW7zKfU29PZRrHaKdaaj0a1S92I6jMg",
        "jkt": "SYijVVM_SDYKOW7zKfU29PZRrHaKdaaj0a1S92I6jMg"
      }
    ]
  },
  {
    "agentId": "drugcardbot",
    "operator": "DrugCard",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.drug-card.io",
    "directoryUrl": "https://app.drug-card.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.drug-card.io"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7RAObUSdXl-1Wmq8slpD_FGkSta9e23IskNvRljzKH8",
        "alg": "EdDSA",
        "jkt": "sXWqDBE5050Ze6-rg5JwxMccG9amOoSkMGwVQ1_D7jk"
      }
    ]
  },
  {
    "agentId": "duckassistbot",
    "operator": "DuckDuckGo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://assistbot.duckduckgo.com",
    "directoryUrl": "https://assistbot.duckduckgo.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "assistbot.duckduckgo.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "upEckfyLMLFHfYMsv4nV--WJRMj6QDO94DNQ1nbywhM",
        "alg": "EdDSA",
        "kid": "Ov3HDsa8JQ39dPEYFvFFN-cUpnz9yNI8LDvr-5LeiBM",
        "jkt": "Ov3HDsa8JQ39dPEYFvFFN-cUpnz9yNI8LDvr-5LeiBM"
      }
    ]
  },
  {
    "agentId": "earlbear_scout",
    "operator": "EarlBear",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://scout.bot.earlbear.com",
    "directoryUrl": "https://scout.bot.earlbear.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "scout.bot.earlbear.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-y_FV6H1q4K3ciqzg3m4WI_GsID4kH3ifD-jn3tW7uY",
        "alg": "EdDSA",
        "kid": "SbFb6Q43qaQpu61Fht0HP_V5Chce9_5HCklfQrC55mU",
        "jkt": "SbFb6Q43qaQpu61Fht0HP_V5Chce9_5HCklfQrC55mU"
      }
    ]
  },
  {
    "agentId": "earningsmadness",
    "operator": "EarningsMadness",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://theearningsmadness.com",
    "directoryUrl": "https://theearningsmadness.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "theearningsmadness.com"
    ],
    "category": "link_preview",
    "keys": []
  },
  {
    "agentId": "earningstrackerbot",
    "operator": "EarningsTracker",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.earningstracker.com",
    "directoryUrl": "https://www.earningstracker.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.earningstracker.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "88HsYhswDPJedms-hH6cUypr6oXOJIW3IEhdu5_WZpM",
        "alg": "EdDSA",
        "kid": "-7ULj6Df6TJ-hn6nsQwP8-FKfbllbvXJ3mtyqTCwn0c",
        "jkt": "-7ULj6Df6TJ-hn6nsQwP8-FKfbllbvXJ3mtyqTCwn0c"
      }
    ]
  },
  {
    "agentId": "easyscan",
    "operator": "codire GmbH",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://admin.itrk-easysafe.de",
    "directoryUrl": "https://admin.itrk-easysafe.de/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "admin.itrk-easysafe.de"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6b2cHaRfZRbZS_2ELsUCQBUAe_jajmvzi_iaz6BGr5s",
        "alg": "EdDSA",
        "kid": "blMPEeG2iPeMk_56OkO6bLj5HXvraX-4A6FKXaEvJdE",
        "jkt": "blMPEeG2iPeMk_56OkO6bLj5HXvraX-4A6FKXaEvJdE"
      }
    ]
  },
  {
    "agentId": "ecom_bot",
    "operator": "falto.net",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.ecom-bot.falto.net",
    "directoryUrl": "https://crawler.ecom-bot.falto.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.ecom-bot.falto.net"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5zYBgSv90xYXXuszxjC3Qhr_x5dWkLgZAoOrGSVl630",
        "alg": "EdDSA",
        "kid": "X-Vi0jUIhh4cIcAmJq42D4peUbIDochQqlK-7R7PlL8",
        "jkt": "X-Vi0jUIhh4cIcAmJq42D4peUbIDochQqlK-7R7PlL8"
      }
    ]
  },
  {
    "agentId": "eduatlas",
    "operator": "Golding Education Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://eduatlas.org",
    "directoryUrl": "https://eduatlas.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "eduatlas.org"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4YzDLxsnmM4QpVX5HmpnFZ4uIqRJmPLAJxwk2Ucv6JQ",
        "alg": "EdDSA",
        "jkt": "-KOPDmLH7jrMINy2U8PsmkHB8x4-g9j7DYQNXwhU930"
      }
    ]
  },
  {
    "agentId": "efixbot",
    "operator": "Eavtor LLP",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://efix.kz",
    "directoryUrl": "https://efix.kz/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "efix.kz"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "electoral_mx",
    "operator": "electoral.mx",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://electoral.mx",
    "directoryUrl": "https://electoral.mx/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "electoral.mx"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yjs3dZHUSjsvyoVbY7erfZUQGYSC5U7sFC1FRsMgXDI",
        "alg": "EdDSA",
        "jkt": "mGY9JQx-DMrEWewesTB4-Vs7oB1yowLqxlY8H-EfeMs"
      }
    ]
  },
  {
    "agentId": "eleplan_errands",
    "operator": "Eleplan",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.eleplan.com",
    "directoryUrl": "https://agent.eleplan.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.eleplan.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pbeEFw2IKegKQv4LIhsy1MiGx12k7BO41VUgPXrbmNc",
        "alg": "EdDSA",
        "jkt": "cKMj5yxHhyTmHu77TPb8VY8DhOafrneSCOmtGpwDst8"
      }
    ]
  },
  {
    "agentId": "emailsendcheck",
    "operator": "Ascend Online Media Limited",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://emailsendcheck.com",
    "directoryUrl": "https://emailsendcheck.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "emailsendcheck.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wtGW34jGyU4Mr8fFL8WHBd_T79Gk25qYNQrXwO02_cg",
        "alg": "EdDSA",
        "jkt": "RTYpGNEbdMleIN9frFWPcXxLuOtelolUyMN49L7Elb8"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oSVtXlNp5r6VjbPqqJRVCPqDXJoYlm205MZNfQjRpuI",
        "alg": "EdDSA",
        "jkt": "IILb07krbVylDpiGs0dlAI9Vy1LZ9B_NvO23WsAuUk4"
      }
    ]
  },
  {
    "agentId": "emonster_web_monitor",
    "operator": "eMonster Solutions",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://emonster.tech",
    "directoryUrl": "https://emonster.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "emonster.tech"
    ],
    "category": "ai_agent",
    "keys": []
  },
  {
    "agentId": "enfiladebot",
    "operator": "Enfilade",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://enfilade.guide",
    "directoryUrl": "https://enfilade.guide/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "enfilade.guide"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1YWGiyQ-Z3ksDZmcPHSaUdA8TiebOXe5OU6g-tYKlaw",
        "alg": "EdDSA",
        "kid": "VOzIOiHbmql1mkhTNDno8H24C_QSYzV_SLERfFPHDnw",
        "jkt": "VOzIOiHbmql1mkhTNDno8H24C_QSYzV_SLERfFPHDnw"
      }
    ]
  },
  {
    "agentId": "enrollebot",
    "operator": "Theory Nexus LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://enrolle.io",
    "directoryUrl": "https://enrolle.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "enrolle.io"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "V1byJdL_IrydiUAXmurgoZGmch1rU2iNgRC0XSBT4SM",
        "alg": "EdDSA",
        "jkt": "bJFDxWIJRT_Qtz9WQ638yod2d20fcVdD0SKLnlKUnGU"
      }
    ]
  },
  {
    "agentId": "enrutadiscovery",
    "operator": "Enruta",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://enruta.ai",
    "directoryUrl": "https://enruta.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "enruta.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "icoVE_KrQb8uMnYnNNBYadd4XcgqBu4Q8JlQjs8nofI",
        "alg": "EdDSA",
        "jkt": "hwcECiZ8alaBH7Dl4NahbWWkI4zkp9V40KmoJaRfdes"
      }
    ]
  },
  {
    "agentId": "enterramon_bots",
    "operator": "Enterrahost",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://enterramon.com",
    "directoryUrl": "https://enterramon.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "enterramon.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "32R5o6DAkPxmWlDHOJN_9ZhLLtz2M6o5vx8OmoWx4g8",
        "alg": "EdDSA",
        "jkt": "CCTRpYi-Rr33XBFcCNGOK9D8iqr50qDPBfGUk5iEp9Q"
      }
    ]
  },
  {
    "agentId": "enterraworkbot",
    "operator": "Enterrahost",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://enterra.work",
    "directoryUrl": "https://enterra.work/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "enterra.work"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7UBABmezfXDwpK3Bx0vSLxWDf5I457WJmtG53WbOFj4",
        "alg": "EdDSA",
        "jkt": "JUqXIegH0mmMQ3mJY-hRvmII7-7Lixli5P13lbccANQ"
      }
    ]
  },
  {
    "agentId": "epochal_user",
    "operator": "epochal",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://epochal-user.crawler.epochal.com",
    "directoryUrl": "https://epochal-user.crawler.epochal.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "epochal-user.crawler.epochal.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "bNkOfKj7p2HDDBx8eMy_UlPN6FpMipKQpUaUUWp8iBE",
        "alg": "EdDSA",
        "jkt": "LFmPiMb-jcKva_OIHPzwNT1xvMaoY8JFcJwHSdosyLA"
      }
    ]
  },
  {
    "agentId": "errand",
    "operator": "James Bachmeier",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://errand.click",
    "directoryUrl": "https://errand.click/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "errand.click"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "VYOCA348pM4k64zELYj-foIW12-2ZB6MSs6SJnFd6A4",
        "alg": "EdDSA",
        "jkt": "uMwG9ZwyqQexo5rxnIz9KBM8NxZNFPmfIt2jmltlhRQ"
      }
    ]
  },
  {
    "agentId": "etpsitespreview",
    "operator": "ETP (Education Technology Professionals, LLC)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://preview.etpsites.com",
    "directoryUrl": "https://preview.etpsites.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "preview.etpsites.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ulPiIY9lExHcqa315JazKy3_puOTcnu9wxsS9UrfJfc",
        "alg": "EdDSA",
        "kid": "CQYPfwaSI1xqPsEIag7xHet18XNn6LKPrclDCfzkWvU",
        "jkt": "CQYPfwaSI1xqPsEIag7xHet18XNn6LKPrclDCfzkWvU"
      }
    ]
  },
  {
    "agentId": "etrite_bot",
    "operator": "Etrite",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.etrite.com",
    "directoryUrl": "https://bot.etrite.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.etrite.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KAwzOU_SPo7r6_93xtmqKFEr6Cv8yUpeEteMkRItspc",
        "alg": "EdDSA",
        "jkt": "IktbLgrJYHftarvf1V9w_p2aAa9cRCe3d0T1KxjD_Ic"
      }
    ]
  },
  {
    "agentId": "even_entry_crawler",
    "operator": "Even Entry",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.evenentry.com",
    "directoryUrl": "https://crawler.evenentry.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.evenentry.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "M5N7tougVpRKcUETCsPuDYJUo7CUpHyTuJMA4yMch08",
        "alg": "EdDSA",
        "kid": "nU8Motr9G_HRS70NNRPuF0XQWZoMCL59aV0eytY9Hdc",
        "jkt": "nU8Motr9G_HRS70NNRPuF0XQWZoMCL59aV0eytY9Hdc"
      }
    ]
  },
  {
    "agentId": "events_in_ba",
    "operator": "Tomás Pietravallo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://5k5z523uu5znmaqrzwm7ud542i0lxmmk.lambda-url.us-east-2.on.aws",
    "directoryUrl": "https://5k5z523uu5znmaqrzwm7ud542i0lxmmk.lambda-url.us-east-2.on.aws/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "5k5z523uu5znmaqrzwm7ud542i0lxmmk.lambda-url.us-east-2.on.aws"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ijr5REglWmRUnXvBJ2BJORwS4uwHmp_82TiKw23Ev9s",
        "alg": "EdDSA",
        "jkt": "FbyM1pHKuUmWIysLzg0UNw_NT4rxCnYOZw60z6HrKKc"
      }
    ]
  },
  {
    "agentId": "everyiowan_hydra",
    "operator": "Theito Tech LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://everyiowan.com",
    "directoryUrl": "https://everyiowan.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "everyiowan.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "J-VRgoQ02GBjqMgirj5xHTfMjOcCV26eOua_SA4kxOU",
        "alg": "EdDSA",
        "kid": "qUrbjQRFMYgfMxgS9SyJWsMuWN84V9Ih3Of7jjtjBn8",
        "jkt": "qUrbjQRFMYgfMxgS9SyJWsMuWN84V9Ih3Of7jjtjBn8"
      }
    ]
  },
  {
    "agentId": "everyweekbot",
    "operator": "EveryWeek",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://everyweek.city",
    "directoryUrl": "https://everyweek.city/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "everyweek.city"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "F1JuVPyAXFN1U9b34fPqine51pGdVXM2GUzsqTBH45o",
        "alg": "EdDSA",
        "kid": "cl2SIjh818fDWuFMSppWz9AWhWsxDL-RqhOakf7kw_Y",
        "nbf": 1795962151,
        "jkt": "cl2SIjh818fDWuFMSppWz9AWhWsxDL-RqhOakf7kw_Y"
      }
    ]
  },
  {
    "agentId": "ewmuseumbot",
    "operator": "E-Wrestling Museum",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.ewmuseum.org",
    "directoryUrl": "https://crawler.ewmuseum.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.ewmuseum.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "lQZL7LRKOk4mfFBZFaw9-P_GddW2e57mXDlc3hGd0RM",
        "alg": "EdDSA",
        "kid": "CUWpvTLpXGejV-7I1zVc_hP25z6RHXbO10JFxxL2_SY",
        "jkt": "CUWpvTLpXGejV-7I1zVc_hP25z6RHXbO10JFxxL2_SY"
      }
    ]
  },
  {
    "agentId": "exaconnect",
    "operator": "Exa",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://exaconnect.crawler.exa.ai",
    "directoryUrl": "https://exaconnect.crawler.exa.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "exaconnect.crawler.exa.ai"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ZWHjqGvjsNM6wp8t6UXFbWw3giC4MDGp-U4LZje_8sY",
        "alg": "EdDSA",
        "kid": "t54ypu2HKV1d5Qml2iDJ80KzNOnE-rcv60dKPTE18d0",
        "jkt": "t54ypu2HKV1d5Qml2iDJ80KzNOnE-rcv60dKPTE18d0"
      }
    ]
  },
  {
    "agentId": "exasearchbot",
    "operator": "Exa",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.exa.ai",
    "directoryUrl": "https://crawler.exa.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.exa.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "f1UrAERwBTuaxqbngzcny0_rm7JycUzgbb0bUUvh0yw",
        "alg": "EdDSA",
        "kid": "sDCpsJpgItYcmF_KhZozOUGIGL6a49yxE3f0yQR5SIA",
        "jkt": "sDCpsJpgItYcmF_KhZozOUGIGL6a49yxE3f0yQR5SIA"
      }
    ]
  },
  {
    "agentId": "exasearchbot_images",
    "operator": "Exa",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://images.crawler.exa.ai",
    "directoryUrl": "https://images.crawler.exa.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "images.crawler.exa.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QJRhKmjgcHrQvrPQ0j_M2ktTo1oKOH7byhUpUvKkPM4",
        "alg": "EdDSA",
        "kid": "6gcbrikhXI96DC5iSR1Dv-RZD14EQx_qGSKC8L6Zaj8",
        "jkt": "6gcbrikhXI96DC5iSR1Dv-RZD14EQx_qGSKC8L6Zaj8"
      }
    ]
  },
  {
    "agentId": "exauser",
    "operator": "Exa",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://exauser.crawler.exa.ai",
    "directoryUrl": "https://exauser.crawler.exa.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "exauser.crawler.exa.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "UBcHds6G9U6NdwxowlyGODfY12d2BDihT5pbPmfZOc8",
        "alg": "EdDSA",
        "kid": "fEcp7SI5JcfvpiZ1M638-CDmUFO6m0fTqc8_Outh7U4",
        "jkt": "fEcp7SI5JcfvpiZ1M638-CDmUFO6m0fTqc8_Outh7U4"
      }
    ]
  },
  {
    "agentId": "exauser_images",
    "operator": "Exa",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://exauser-images.crawler.exa.ai",
    "directoryUrl": "https://exauser-images.crawler.exa.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "exauser-images.crawler.exa.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6IL6rzCIPaRFTNaILm4s94oGq48Lag37uTbBDfNIBSM",
        "alg": "EdDSA",
        "kid": "2pNCc2emM6ETsXUqyWKN0x91CJP7df1fJFTdOAzqRow",
        "jkt": "2pNCc2emM6ETsXUqyWKN0x91CJP7df1fJFTdOAzqRow"
      }
    ]
  },
  {
    "agentId": "factcheckal",
    "operator": "Factcheck.al",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://factcheck.al",
    "directoryUrl": "https://factcheck.al/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "factcheck.al"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yg6NphX40j1GIWxfSJnxlE_dFgsUZ9aWJYy6LtDULKM",
        "alg": "EdDSA",
        "jkt": "FGRv8xP02Cb6eXR5wqZb_cfJ2Cub55pIfT3ubwFouio"
      }
    ]
  },
  {
    "agentId": "factfiefcapturebot",
    "operator": "Fact Fief",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://factfief.com",
    "directoryUrl": "https://factfief.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "factfief.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ULgltTknvaIaiG4R0o0bTtxduvewXqa-pZ1JYEbdFM0",
        "alg": "EdDSA",
        "jkt": "GD89QO5sckBP_OdybKHLIkqem8I67puQYdmTX3mnPuo"
      }
    ]
  },
  {
    "agentId": "factoryfoxbot",
    "operator": "getfactoryfox.com",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://getfactoryfox.com",
    "directoryUrl": "https://getfactoryfox.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "getfactoryfox.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "IzdOCv7vdr06suMQ7eVw98jmEMA2c74O_WzZNiD20E4",
        "alg": "EdDSA",
        "jkt": "yHxWceq_51GfZkP3bpT1Y0GYrl6BKUr5caFwnh1ULvg"
      }
    ]
  },
  {
    "agentId": "faibot",
    "operator": "Fai Ventures",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://faiventures.com",
    "directoryUrl": "https://faiventures.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "faiventures.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-1MR_lZOLz_iOOlcbB4Q491qWT7KxSDC_QtWSGiKM6s",
        "alg": "EdDSA",
        "jkt": "zA9i76t7W_Hcyl3j1jH-8PSehAd1ZK9zsc4nxxE7F7w"
      }
    ]
  },
  {
    "agentId": "familyrumpus",
    "operator": "Kerfuffle Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.familyrumpus.com",
    "directoryUrl": "https://api.familyrumpus.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.familyrumpus.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "HSKYZLtKkc9eSpWuhWWM26QKkmzWDIfrQ8930QYxjeg",
        "alg": "EdDSA",
        "jkt": "dLg0kdgWdbezV5JKmfBL10YPxHxM88rtgqvA6ws8mFc"
      }
    ]
  },
  {
    "agentId": "fandorbot",
    "operator": "Outworld Apps",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fandor.ro",
    "directoryUrl": "https://fandor.ro/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fandor.ro"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "BYAz0yXSVPjB7HHi-SjDI7ffr8EHq2c8HozS2RyhHv4",
        "alg": "EdDSA",
        "kid": "IetPkZ-DZUngJ9A640h7W4zAPqi0frvdY_E9LqGd_Os",
        "jkt": "IetPkZ-DZUngJ9A640h7W4zAPqi0frvdY_E9LqGd_Os"
      }
    ]
  },
  {
    "agentId": "farmetricabot",
    "operator": "Farmetrica",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://farmetrica.net",
    "directoryUrl": "https://farmetrica.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "farmetrica.net"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xfK3oK1rRfQrG7_fYrrBNiPPCCNqN35qeEY2tUHjM-w",
        "alg": "EdDSA",
        "jkt": "3WylKHToxEHb8C27BveysbMmea8HePrlK5Jjo8fVojU"
      }
    ]
  },
  {
    "agentId": "fastah_goodbot",
    "operator": "Fastah Inc",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://goodbot.fastah.net",
    "directoryUrl": "https://goodbot.fastah.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "goodbot.fastah.net"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "OtpvhB2ZxDcJCaoLlsMZ4z6q1KY0CJOIxIr1XOmKdeg",
        "alg": "EdDSA",
        "jkt": "jeo5uY2d7vK3ZLJvZmIi97I1nReLodk2B5Fc-KSuUlY"
      }
    ]
  },
  {
    "agentId": "feasabot",
    "operator": "Feasa LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://feasa.ai",
    "directoryUrl": "https://feasa.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "feasa.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qwEV9PKNrX1OlMBdP5pzxPmxCQ4wal1jXE6KMBr0Pls",
        "alg": "EdDSA",
        "jkt": "iICvE-If_YUJEFgV1bStoxjgT2w5wMlz4MEQ1Z1-hSY"
      }
    ]
  },
  {
    "agentId": "feedarabot",
    "operator": "Feedara",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://feedara.io",
    "directoryUrl": "https://feedara.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "feedara.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "aztB4OFRCGxLiYm6YxHOgw81SZxuRvkbctgUOYWQaVo",
        "alg": "EdDSA",
        "jkt": "1rs2h_RU_re1GOVmAaQkeVK2eOB8fibeK_1BVheLVaA"
      }
    ]
  },
  {
    "agentId": "fiablebot",
    "operator": "DIGIZONE SARL (Fiable.tn)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fiable.tn",
    "directoryUrl": "https://fiable.tn/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fiable.tn"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "sbooIvDGJfT-UU4ifBa7I-FNRT8ioY0uoCZ2PG-UNjk",
        "alg": "EdDSA",
        "kid": "WB0f1ZRCFHF2wVXrca1vGuvIzsRni0hZA67KXI8uBe4",
        "jkt": "WB0f1ZRCFHF2wVXrca1vGuvIzsRni0hZA67KXI8uBe4"
      }
    ]
  },
  {
    "agentId": "fieldstatebot",
    "operator": "Fieldstate (fieldstate.org)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fieldstate.org",
    "directoryUrl": "https://fieldstate.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fieldstate.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dvQ4ukvaX-KfTWKXg4HX6HLw98Ut-Q__TlupokE2JF8",
        "alg": "EdDSA",
        "kid": "MaEHmVxVE2xFR5O8Geud-Z8DMtogxnpu-V0WYX3bbn0",
        "jkt": "MaEHmVxVE2xFR5O8Geud-Z8DMtogxnpu-V0WYX3bbn0"
      }
    ]
  },
  {
    "agentId": "figgybot",
    "operator": "Red Hot Media s.r.o.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://figgy.app",
    "directoryUrl": "https://figgy.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "figgy.app"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "I4IUs2x7GAzVCYfowRPpT-v09ubpdaJTFJIxwKRNW3g",
        "alg": "EdDSA",
        "jkt": "ekDo4BgL7IYFdIcsKIikfflXBoQvH15Rjok4Cv5ljeI"
      }
    ]
  },
  {
    "agentId": "filamentradarpricebot",
    "operator": "FilamentRadar",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://filamentradar.pl",
    "directoryUrl": "https://filamentradar.pl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "filamentradar.pl"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "24CJN1vkemsAPtHFSp5Y1q9c4FoRlOpgNy9pjqCL0xs",
        "alg": "EdDSA",
        "jkt": "9olMaMfrWmRmk2jfDtwoK_tGcV0KBkOD1On8m0FdPnw"
      }
    ]
  },
  {
    "agentId": "filmarks_ec_importer",
    "operator": "Tsumiki Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.filmarks.com",
    "directoryUrl": "https://bot.filmarks.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.filmarks.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "filmradar",
    "operator": "jensingelse.nl",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.jensingelse.nl",
    "directoryUrl": "https://www.jensingelse.nl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.jensingelse.nl"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "H5Zf49ZiUrVLSd4EA0qOZSEm-iulsCkL2DMr05GsPGg",
        "alg": "EdDSA",
        "jkt": "RXuoeZfa0oMtEIZvxtza3BSE832ERqfeawvDaHaYBFM"
      }
    ]
  },
  {
    "agentId": "findagovjobbot",
    "operator": "Xeot LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.findagovjob.com",
    "directoryUrl": "https://api.findagovjob.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.findagovjob.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XowBRR3Qh34usVvc9YxJIEskrCCbSfW0SdjVlcgzqBw",
        "alg": "EdDSA",
        "kid": "csvHpvOsg1Iy286hkuPUuSAGQzljIiTFWgA9OGVmKec",
        "jkt": "csvHpvOsg1Iy286hkuPUuSAGQzljIiTFWgA9OGVmKec"
      }
    ]
  },
  {
    "agentId": "findalinkbot",
    "operator": "Find A.link",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://find-a.link",
    "directoryUrl": "https://find-a.link/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "find-a.link"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "FKxbzZcEzfX1BnB4BRNWX9ZlJ-ZCjksNNSxCA6DZ6AM",
        "alg": "EdDSA",
        "jkt": "ZKx4g4ES6Tw1olWc_ZBsJMNl9t3zORVy5Wl_GuwzCek"
      }
    ]
  },
  {
    "agentId": "findatahiringradar",
    "operator": "FinData Consulting",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://hiring.findataconsulting.com",
    "directoryUrl": "https://hiring.findataconsulting.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "hiring.findataconsulting.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Y1XyJBWfVGEOxKmFVxXGV1geRVceoNKYOXOIvL0fB70",
        "alg": "EdDSA",
        "jkt": "duhfC1e48N5MVOdMXy1pDWrEeqIonHSp39hSCol45b0"
      }
    ]
  },
  {
    "agentId": "findmestockbot",
    "operator": "FindMeStock",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.findmestock.com",
    "directoryUrl": "https://bot.findmestock.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.findmestock.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "45gXtBP4JTTrKB-UMaWX-lkvhcq-Vsw_yeomd7v1Koo",
        "alg": "EdDSA",
        "kid": "qbDkZeGskDfJsr2Vnjr2Zs9BttbULhwpSovTVWSo7x4",
        "jkt": "qbDkZeGskDfJsr2Vnjr2Zs9BttbULhwpSovTVWSo7x4"
      }
    ]
  },
  {
    "agentId": "findwisebot",
    "operator": "Findwise LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.getfindwise.com",
    "directoryUrl": "https://www.getfindwise.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.getfindwise.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "3GBeDhe-GeNBm59krPzUHXZMiNEUU8pouo4PbcNJdpk",
        "alg": "EdDSA",
        "kid": "DYKZrCevnX6ZDvvWj1qPWZ63aJQs8J8FVbYUu8MecHo",
        "jkt": "DYKZrCevnX6ZDvvWj1qPWZ63aJQs8J8FVbYUu8MecHo"
      }
    ]
  },
  {
    "agentId": "firmlyai_bot",
    "operator": "Firmly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.firmly.online",
    "directoryUrl": "https://api.firmly.online/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.firmly.online"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "J_VZSQqSsLFJqZfqyLylAsncF_0IEcXSuqNuWL4l_68",
        "alg": "EdDSA",
        "kid": "z5QNfiqQln9vi6bknBcrseX_7gJHfIBX4Mx_0C6ALQE",
        "jkt": "z5QNfiqQln9vi6bknBcrseX_7gJHfIBX4Mx_0C6ALQE"
      }
    ]
  },
  {
    "agentId": "fitsrailbot",
    "operator": "FitsRail",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.fitsrail.com",
    "directoryUrl": "https://bot.fitsrail.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.fitsrail.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "JIqyDnOVP8LlYh9r60HxjS4uds7gbaxCBfk9h1ELcm8",
        "alg": "EdDSA",
        "kid": "SCHupUDQZg51QgYOiLyVOHCY4719E6YuWUriC0FxnEw",
        "jkt": "SCHupUDQZg51QgYOiLyVOHCY4719E6YuWUriC0FxnEw"
      }
    ]
  },
  {
    "agentId": "fittedbot",
    "operator": "Durima LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fittedbot.com",
    "directoryUrl": "https://fittedbot.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fittedbot.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "YopOdLpXOw5dREXh-f6ImnGLzb7PwTwrxb_PL0ZDWdE",
        "alg": "EdDSA",
        "kid": "OyD1xMwj3Am48T2zqW2QidJE6dF1ilArnLKDYksKeJ8",
        "nbf": 1792231618,
        "jkt": "OyD1xMwj3Am48T2zqW2QidJE6dF1ilArnLKDYksKeJ8"
      }
    ]
  },
  {
    "agentId": "flamio_scout",
    "operator": "Flamio",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://flamio.org",
    "directoryUrl": "https://flamio.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "flamio.org"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "eD6WgGv2ZojffHQH-Fmug-DyjI6mpu2t3hUkO9vwgdk",
        "alg": "EdDSA",
        "jkt": "ttE3BGLcHr083Jgf2aISCeduTkDPLB9-8CmBoh29Btg"
      }
    ]
  },
  {
    "agentId": "fleetregistry_agents",
    "operator": "FleetRegistry",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fleetregistry.ai",
    "directoryUrl": "https://fleetregistry.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fleetregistry.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "hOpdmUSsQwWGhFkaw-HoegNOwTXbPJ4ML4S9cCH_pzo",
        "alg": "EdDSA",
        "kid": "Cme2pyzSoFlDDnk8miEM8gB4m7OsPhMUnm9APv9fQ_s",
        "jkt": "Cme2pyzSoFlDDnk8miEM8gB4m7OsPhMUnm9APv9fQ_s"
      }
    ]
  },
  {
    "agentId": "flockwp",
    "operator": "FlockWP",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://flockwp.com",
    "directoryUrl": "https://flockwp.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "flockwp.com"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "flowpane",
    "operator": "Flowpane Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.flowpane.com",
    "directoryUrl": "https://crawler.flowpane.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.flowpane.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "JNVcJmCuBxesWK8xLmWn8C8ufY_y5eN3JhljtBlKWDM",
        "alg": "EdDSA",
        "kid": "QZdoanWPKy-cHIy6B080FKtxV0Zky1tSDQ6WIslvi7E",
        "nbf": 1773407030860,
        "exp": 1804943030860,
        "jkt": "QZdoanWPKy-cHIy6B080FKtxV0Zky1tSDQ6WIslvi7E"
      }
    ]
  },
  {
    "agentId": "flyingpress",
    "operator": "FlyingWeb LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://page-optimizer.flyingpress.com",
    "directoryUrl": "https://page-optimizer.flyingpress.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "page-optimizer.flyingpress.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "jPA7PFji9xhqVgd9qDyB5luq35fB-oCCUua1tMk4OeA",
        "alg": "EdDSA",
        "jkt": "LKQFpaanYp_W8NrLa7HJwWO4Zz-FFNC5zNWt5OaYKBA"
      }
    ]
  },
  {
    "agentId": "foodysee_pathfinder",
    "operator": "CNetX GmbH",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://foodysee.com",
    "directoryUrl": "https://foodysee.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "foodysee.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "F67ptqF8YqOf_M1m0ZhaUInO7r0pkbKweNtw44fkyZk",
        "alg": "EdDSA",
        "jkt": "AuWuu-Fn1tknKMCiXqtZ95hE31rglddJphnxpfupyX4"
      }
    ]
  },
  {
    "agentId": "foregroundbot",
    "operator": "Foreground",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://foreground.day",
    "directoryUrl": "https://foreground.day/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "foreground.day"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "lztN1MtV-__0ecVF3FwCxrXV_miVc256SLIONS9D_FI",
        "alg": "EdDSA",
        "jkt": "HCda91cCX9E7e18iUWSOPtWEomRKPFnNibYDvTytTgA"
      }
    ]
  },
  {
    "agentId": "forge",
    "operator": "Everdata IA",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://forge.everdata-ia.fr",
    "directoryUrl": "https://forge.everdata-ia.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "forge.everdata-ia.fr"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QJLI29NiDiFnEtHYItxClb7nO1C9mtqkt-O40E_CzLI",
        "alg": "EdDSA",
        "kid": "LWD9XxjpC4VHKpewC7nThbOHojCuePH5ozX0KxA4OqI",
        "jkt": "LWD9XxjpC4VHKpewC7nThbOHojCuePH5ozX0KxA4OqI"
      }
    ]
  },
  {
    "agentId": "fossickbot",
    "operator": "DATAFREAK LTD",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fossick.bot",
    "directoryUrl": "https://fossick.bot/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fossick.bot"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "JEWpVXtS_y8jBnGYIGeXYulwAGbcVktLY8zNKxkWWRw",
        "alg": "EdDSA",
        "kid": "oKoTfmmA1tNR6hCXq5UfSOQt3-lXRhqIleoJ1euh6sA",
        "jkt": "oKoTfmmA1tNR6hCXq5UfSOQt3-lXRhqIleoJ1euh6sA"
      }
    ]
  },
  {
    "agentId": "foureff",
    "operator": "BITS - Benedikt IT Services e.U.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.4f.at",
    "directoryUrl": "https://www.4f.at/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.4f.at"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "PSt-3AI4ELnVDlSTS1RMJN9bur8CkZbDzeB2Yr4WrfE",
        "alg": "EdDSA",
        "kid": "UF6153F6uCkj3ToZj56KDGtXJdC5z22GTCEC1pp9Oyc",
        "jkt": "UF6153F6uCkj3ToZj56KDGtXJdC5z22GTCEC1pp9Oyc"
      }
    ]
  },
  {
    "agentId": "fourishbot",
    "operator": "HakuSoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fourish-api-production.up.railway.app",
    "directoryUrl": "https://fourish-api-production.up.railway.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fourish-api-production.up.railway.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "AFPqNOzt1dvbjlVv64fqxdfzOkjUGMEUBxK7QMr7ROs",
        "alg": "EdDSA",
        "jkt": "Uy7JWWw_1EdBQvzStMW3EcXPLdSMYQVxleyt8cY-abE"
      }
    ]
  },
  {
    "agentId": "frederickfuse",
    "operator": "FrederickFuse",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://frederickfuse.org",
    "directoryUrl": "https://frederickfuse.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "frederickfuse.org"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "bfCYXb6EtXE2MQCDBXX3pG47cS1OC9yC6M9f9CJ1PyU",
        "alg": "EdDSA",
        "jkt": "-kIo3ET4kYDz0qybcklv5NRfRVzieimUe8VGNebnU30"
      }
    ]
  },
  {
    "agentId": "french_job_offers",
    "operator": "French job offers",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://french-job-offers.hexa-data.app",
    "directoryUrl": "https://french-job-offers.hexa-data.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "french-job-offers.hexa-data.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zoH9T6UPgM4GJz8HuZczCi-igm4IYRDa8VhafV_5CJM",
        "alg": "EdDSA",
        "jkt": "ypQCFxm0RtJ53iXLvkd-hM-FkS4GbVCGFReS02fsciA"
      }
    ]
  },
  {
    "agentId": "fuelmadebot",
    "operator": "FUEL MADE",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://staging.grow.fuelmade.com",
    "directoryUrl": "https://staging.grow.fuelmade.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "staging.grow.fuelmade.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "aQBk5BN66nxx7EnuuIqe6EHVl1OxOjFgi_HVahBMPy4",
        "alg": "EdDSA",
        "kid": "Fp3D4j7ktgV2qVEsOeMFgSwNFlVYJt_7tJt5uKoAuJ4",
        "jkt": "Fp3D4j7ktgV2qVEsOeMFgSwNFlVYJt_7tJt5uKoAuJ4"
      }
    ]
  },
  {
    "agentId": "functionize",
    "operator": "Functionize",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.functionize.com",
    "directoryUrl": "https://bot.functionize.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.functionize.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EStRrqwNh5crFo3AoFr4E3Lxnu9CqKwdtk3YsAEPjik",
        "alg": "EdDSA",
        "jkt": "Nbhgr5cZJx7DXR81B_pGgh7Az2rTttc-XBe1yLyGFIM"
      }
    ]
  },
  {
    "agentId": "fyndagent",
    "operator": "Fynd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.fynd.ai",
    "directoryUrl": "https://agent.fynd.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.fynd.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XepDBXqd2dVM1KnkuUhvfgFZwPrsNPpeN0kWzdWU3_0",
        "alg": "EdDSA",
        "kid": "qYEe9j4kzXrsyVs3Owq3Wxr7fUlTRTufCfNZ6cOxx3E",
        "jkt": "qYEe9j4kzXrsyVs3Owq3Wxr7fUlTRTufCfNZ6cOxx3E"
      }
    ]
  },
  {
    "agentId": "galdrikbot",
    "operator": "Galdrik (galdrik.com)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://galdrik.com",
    "directoryUrl": "https://galdrik.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "galdrik.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4AAQth0yfD0X69Ml6ILGotokQQA-g1QIWCQ4ob52PFc",
        "alg": "EdDSA",
        "jkt": "SIwaD4Z9g4yH5xC0qtNPeIXPewGlmn1wmrAuEWd_WEg"
      }
    ]
  },
  {
    "agentId": "gallopingdigital_crawler",
    "operator": "Galloping Digital",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.gallopingdigital.com",
    "directoryUrl": "https://crawler.gallopingdigital.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.gallopingdigital.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "17wZrzY70-wkn6OMyxhL5OqKOJtdl8jwlM0pJ2yCAmU",
        "alg": "EdDSA",
        "kid": "i1DNSrnawfp7_RCvfrlmhxw_QpJsCC1ERuUvFWuSydA",
        "jkt": "i1DNSrnawfp7_RCvfrlmhxw_QpJsCC1ERuUvFWuSydA"
      }
    ]
  },
  {
    "agentId": "gbtradarbot",
    "operator": "Gdansk Bay Tech",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mapa.gdanskbaytech.pl",
    "directoryUrl": "https://mapa.gdanskbaytech.pl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mapa.gdanskbaytech.pl"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "mG5-UrdOzmcW6Ibfk0k9eOR1CLGya_tDuuyqAhMroJQ",
        "alg": "EdDSA",
        "jkt": "5FsD_YhVernbnW5MJ-ySxlDaAvNnkf02o73FnPe_M70"
      }
    ]
  },
  {
    "agentId": "geedoproductfinder",
    "operator": "Geedo SIA",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://geedo.com",
    "directoryUrl": "https://geedo.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "geedo.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8sqpjWJzDaVZhgeH19N3lMjNyaXGk5g26LdFw7kY9ao",
        "alg": "EdDSA",
        "kid": "bIdJGCkvaYwTIVaN1ikqyeiLY6ygZA1bay3T6WoAs8E",
        "jkt": "bIdJGCkvaYwTIVaN1ikqyeiLY6ygZA1bay3T6WoAs8E"
      }
    ]
  },
  {
    "agentId": "geftbot",
    "operator": "GEFT",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://geft.ai",
    "directoryUrl": "https://geft.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "geft.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4Ota9g3BNk8az0J3bmp0MAUIzg0gmc1QuIS2WZdAuWE",
        "alg": "EdDSA",
        "kid": "fuFiadwHtGEjSaIQ37ap_ESPrPkrtCp-Xiogiin-Rqk",
        "jkt": "fuFiadwHtGEjSaIQ37ap_ESPrPkrtCp-Xiogiin-Rqk"
      }
    ]
  },
  {
    "agentId": "gemmetricbot",
    "operator": "Gemmetric LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://gemmetric.ai",
    "directoryUrl": "https://gemmetric.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "gemmetric.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2_H9WuYISksVoP-hTH9RP6KjNk83WaRv3E6Ig7561is",
        "alg": "EdDSA",
        "kid": "khj92vO31bg3Njn6xsfDYHpspOK0ccYDBo6QpnsytAU",
        "jkt": "khj92vO31bg3Njn6xsfDYHpspOK0ccYDBo6QpnsytAU"
      }
    ]
  },
  {
    "agentId": "genticone_gateway",
    "operator": "GenticOne",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://gateway.genticone.com",
    "directoryUrl": "https://gateway.genticone.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "gateway.genticone.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EScAwiQ6Alsm5FEO1ZY-y72Qa7wN1uzbWy1VY4BGCDE",
        "alg": "EdDSA",
        "kid": "tnrj4CuaAWStfFgSjUkAfOyJLwTUB4ECz7koypBbYkM",
        "jkt": "tnrj4CuaAWStfFgSjUkAfOyJLwTUB4ECz7koypBbYkM"
      }
    ]
  },
  {
    "agentId": "genticone_scanner",
    "operator": "GenticOne",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.genticone.com",
    "directoryUrl": "https://api.genticone.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.genticone.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "bSUA8Br9t3C1F_io9AU6gGyLu2jc_CPbk5UzHosk04I",
        "alg": "EdDSA",
        "kid": "bfKhn91cTWdrlQ4JsEAAVmutJRjVZj3Rmq7iOwyUxsk",
        "jkt": "bfKhn91cTWdrlQ4JsEAAVmutJRjVZj3Rmq7iOwyUxsk"
      }
    ]
  },
  {
    "agentId": "ghostexplore",
    "operator": "Ghost",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://explore.ghost.org",
    "directoryUrl": "https://explore.ghost.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "explore.ghost.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "FtLVGJOno6urYy4Wlnyh95EqVhHiPN3Hl_TV42pjfMU",
        "alg": "EdDSA",
        "jkt": "qvSgU2nYkKAhIQeMMWHDyfJllybLTUK4Ho6O4HTZw_A"
      }
    ]
  },
  {
    "agentId": "gifteasy",
    "operator": "Logicly Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://gifteasy.ai",
    "directoryUrl": "https://gifteasy.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "gifteasy.ai"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "cwWZfRJN1N7WiCpcDPWeW9vJ9rR3qyQVjQzC0v8HLpI",
        "alg": "EdDSA",
        "kid": "GRmon4n7aKNoN_eMBmKK9avzeEVmkEiRMxN84i6x3V4",
        "jkt": "GRmon4n7aKNoN_eMBmKK9avzeEVmkEiRMxN84i6x3V4"
      }
    ]
  },
  {
    "agentId": "gist_ai_web_bot_auth",
    "operator": "ProRata.ai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://gist.ai",
    "directoryUrl": "https://gist.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "gist.ai"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "glancelotbot",
    "operator": "HUMAN Security",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://wba.script.ac",
    "directoryUrl": "https://wba.script.ac/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "wba.script.ac"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7irqJ6MEDCAOKSPsQAlBMYStW-ZHmdUa8gaG2FJXhKU",
        "alg": "EdDSA",
        "jkt": "sJU9PzVi6tQzcwFwVCTBY-JMrkacG485IC6Vx7cx39g"
      }
    ]
  },
  {
    "agentId": "glopalbot",
    "operator": "Glopal",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.glopalstore.com",
    "directoryUrl": "https://bot.glopalstore.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.glopalstore.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "C14mQQdw_jnLgAnJg-4EiszYcg6loOu6QbWhUgpmuXc",
        "alg": "EdDSA",
        "kid": "54Haq2fTO9Rktmk7072LAZeQH6wk93pKjabidhShawo",
        "jkt": "54Haq2fTO9Rktmk7072LAZeQH6wk93pKjabidhShawo"
      }
    ]
  },
  {
    "agentId": "godlyhubbot",
    "operator": "GodlyHub",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.godlyhub.com",
    "directoryUrl": "https://bot.godlyhub.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.godlyhub.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "r0SxzlZUnXlB2GEOzs5OmZEnYHrYgBYdaGmJ-2_hnAA",
        "alg": "EdDSA",
        "jkt": "GTQZK8jrou0CCGPFOyumAC3gJxH4-yzZHoacjPCFNbM"
      }
    ]
  },
  {
    "agentId": "godobot",
    "operator": "Go Do, LLC (Utah, USA)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mcp.go-do.live",
    "directoryUrl": "https://mcp.go-do.live/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mcp.go-do.live"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kZBxgPPgfcLnu6YRP22A8uX-jdV8VOo8VJ7FoyTV5wY",
        "alg": "EdDSA",
        "jkt": "-i8AXEBYX7Rf_QleEwHeDlx28nGhSm-K3qmRvD1K7qw"
      }
    ]
  },
  {
    "agentId": "goodforbotsbot",
    "operator": "Good for Bots",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://goodforbots.com",
    "directoryUrl": "https://goodforbots.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "goodforbots.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1Z-RJyF1Fvjf0DiA-TDuf3Jnba0mkMxFFz5kXjCV3nk",
        "alg": "EdDSA",
        "kid": "iMzkPzstyoD8UMOEZsCjjvgl2kszqkBMm94R-FdvGV0",
        "jkt": "iMzkPzstyoD8UMOEZsCjjvgl2kszqkBMm94R-FdvGV0"
      }
    ]
  },
  {
    "agentId": "grandrankerbot",
    "operator": "Grandranker",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.grandranker.com",
    "directoryUrl": "https://app.grandranker.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.grandranker.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-qVoU9LzWDdvH-uN_rD3tP8X7hsBEOKRVviQ-Zle_GU",
        "alg": "EdDSA",
        "jkt": "EPEncvFrNhiuM3PE8253KV8sOuVpVRd9MWBB0VTk3yY"
      }
    ]
  },
  {
    "agentId": "graphinsightbot",
    "operator": "GraphInsight",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://graphinsight.fr",
    "directoryUrl": "https://graphinsight.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "graphinsight.fr"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7vxZ6XO3aa9l8pDAdB6zTTxenBwUtzgyhG-2JJjuMio",
        "alg": "EdDSA",
        "kid": "0FGNA73HbolAYLBWFkyrdUvk6p_ttmODitXISTLe_eQ",
        "jkt": "0FGNA73HbolAYLBWFkyrdUvk6p_ttmODitXISTLe_eQ"
      }
    ]
  },
  {
    "agentId": "grimlabot",
    "operator": "Cloudier",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://grimla.com",
    "directoryUrl": "https://grimla.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "grimla.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zrcpaDVT59yDq8-8l0MBnPlqUSHWas3IWsAJMbyCARE",
        "alg": "EdDSA",
        "kid": "DEVA4-19auwGif4dHwv-aV9OViyCxH2_cLSZKWJb8cE",
        "jkt": "DEVA4-19auwGif4dHwv-aV9OViyCxH2_cLSZKWJb8cE"
      }
    ]
  },
  {
    "agentId": "grok_bot",
    "operator": "xAI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cursorusercontent.com",
    "directoryUrl": "https://cursorusercontent.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cursorusercontent.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "STDZXOMW-Cg7paRpv_BtjujEHIQVNbzidfjY9M9w6hc",
        "alg": "EdDSA",
        "kid": "Vuxu4khgzIe0b30Nd6hq2envAuVBFMTDqorSNIUb_Oo",
        "nbf": 1786403101,
        "exp": 1817939101,
        "jkt": "Vuxu4khgzIe0b30Nd6hq2envAuVBFMTDqorSNIUb_Oo"
      }
    ]
  },
  {
    "agentId": "grove",
    "operator": "IIS New Media Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://grove.iis.tools",
    "directoryUrl": "https://grove.iis.tools/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "grove.iis.tools"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5CEmqY5bGt7496__EGHeJuBQqGHQrsfrqoHOTewllaw",
        "alg": "EdDSA",
        "kid": "q92If5Z0O1HeDICde01zh0l_HXlnps0nNDThoXvruTc",
        "jkt": "q92If5Z0O1HeDICde01zh0l_HXlnps0nNDThoXvruTc"
      }
    ]
  },
  {
    "agentId": "growganicbot",
    "operator": "GrowGanic",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://growganic.io",
    "directoryUrl": "https://growganic.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "growganic.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "AtRhKFKPoAlUMgPPdj9Hdq4tvZWLQwWyKfpKDtD2qRM",
        "alg": "EdDSA",
        "jkt": "-IYgg6ftAfHmamOKFFlsgwC__z36q8bBUzH2WOnRBUk"
      }
    ]
  },
  {
    "agentId": "gsc_wizard",
    "operator": "GSC Wizard",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://tool.gscwizard.com",
    "directoryUrl": "https://tool.gscwizard.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "tool.gscwizard.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vtegnGQU9btSQpJamSp_IGbu5e4Io1Tr3gIw60YTz5E",
        "alg": "EdDSA",
        "jkt": "O4D1OFunrfAdBY8GMd_2XONGYM3GdZUmC06IKFh0AUM"
      }
    ]
  },
  {
    "agentId": "gtmspy",
    "operator": "gtmspy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.gtmspy.io",
    "directoryUrl": "https://bot.gtmspy.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.gtmspy.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8WtxrPPgsyD7xlYVW1_6CmygNG71AiPPom9RqAsh0f0",
        "alg": "EdDSA",
        "jkt": "KyoxbUpLwNzlv8hnNI5suSI8Ol76BHzCmdx0Xtmhm84"
      }
    ]
  },
  {
    "agentId": "gunpladealsbot",
    "operator": "gunpla.deals",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.gunpla.deals",
    "directoryUrl": "https://bot.gunpla.deals/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.gunpla.deals"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xJob3JVENUCCI1R70vlu7OK3kckY8nXJRShVwTElrbE",
        "alg": "EdDSA",
        "kid": "V-TKEJyMiFUozGnSB2vKiTEKIN6h5j-0eR9p8ufV7ow",
        "jkt": "V-TKEJyMiFUozGnSB2vKiTEKIN6h5j-0eR9p8ufV7ow"
      }
    ]
  },
  {
    "agentId": "guthbot",
    "operator": "Guth Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://guth.news",
    "directoryUrl": "https://guth.news/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "guth.news"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "gydrbot",
    "operator": "Gydr",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://public.api.gydr.ai",
    "directoryUrl": "https://public.api.gydr.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "public.api.gydr.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "bt5w_r9xEHKElOsqZgvAoKFux3g119_jiXJZH9sGbv0",
        "alg": "EdDSA",
        "kid": "tnOuVjwHiCerA8nUwk0YsWrPnKX9eXBabp_iAnQqpWw",
        "jkt": "tnOuVjwHiCerA8nUwk0YsWrPnKX9eXBabp_iAnQqpWw"
      }
    ]
  },
  {
    "agentId": "haiku_searchbot",
    "operator": "CLERK SAS",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://harvest.haiku.fr",
    "directoryUrl": "https://harvest.haiku.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "harvest.haiku.fr"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "UOShRqFaF8r8wlbds9gWSmK2qctgmBIykpgJAF7ZCWI",
        "alg": "EdDSA",
        "jkt": "6OmfFF491b0Z9teWQOnTv7i2_Vbo7A5Lq05d2-3J7FY"
      }
    ]
  },
  {
    "agentId": "hamletbot",
    "operator": "Hamlet",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.myhamlet.com",
    "directoryUrl": "https://api.myhamlet.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.myhamlet.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "23TxtKbLvs8NJr675KMpGwSz1QXgJSN3oq6gv1zVEmk",
        "alg": "EdDSA",
        "kid": "Pt0E6ilQyznyMpErRcHoy-TlWV-bDnYIi9kwSbjWMhU",
        "jkt": "Pt0E6ilQyznyMpErRcHoy-TlWV-bDnYIi9kwSbjWMhU"
      }
    ]
  },
  {
    "agentId": "hankbot",
    "operator": "hank.parts",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://hank.parts",
    "directoryUrl": "https://hank.parts/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "hank.parts"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "o5fxMzBez007PgXS-vHhVExcYsxMYAWQwpQZouyffPI",
        "alg": "EdDSA",
        "jkt": "5LiRlDGOiRHwJZkCnjiPSidMdj2PGAZXV6zZ1oVWOlo"
      }
    ]
  },
  {
    "agentId": "harkbot",
    "operator": "Hark",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.hark.com",
    "directoryUrl": "https://app.hark.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.hark.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RxCdJ5yrUQKpKjxWWlMg1ReDuvK0m3cbvk6rloMucqQ",
        "alg": "EdDSA",
        "kid": "geKfn3pZ7LIhikJJAl9_c3vMPpckLUFdDOyMxUsRAgI",
        "jkt": "geKfn3pZ7LIhikJJAl9_c3vMPpckLUFdDOyMxUsRAgI"
      }
    ]
  },
  {
    "agentId": "hatangbot",
    "operator": "Ha Tang",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://hatang.dev",
    "directoryUrl": "https://hatang.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "hatang.dev"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ucuTfsghqN_L5bshtIE0XUK-jw42AMmWfYsRclJQVYA",
        "alg": "EdDSA",
        "jkt": "63MAEPoy4qhScNkiMlqbNhUNh9rbIGIgaH_AubmSMjE"
      }
    ]
  },
  {
    "agentId": "havenbot",
    "operator": "Denis Galashevskii",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://haven.galashevsky.com",
    "directoryUrl": "https://haven.galashevsky.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "haven.galashevsky.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "q4xWKO4JWsaxgpBXgYXmCzhCnQBZyc2Mav_IyJ17FWU",
        "alg": "EdDSA",
        "jkt": "8FkYfFjY76PMqZQuj2jXoJrA9QW9aSM1Z7J1y-P1FBM"
      }
    ]
  },
  {
    "agentId": "healthcareersbot",
    "operator": "Cleared Systems, LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://healthcareers.app",
    "directoryUrl": "https://healthcareers.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "healthcareers.app"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "VDf9m_HORbbBCaFMLYQR3CHSkeOkBe7Bg5gC04TQwtA",
        "alg": "EdDSA",
        "kid": "yvbpRtexB30E4li5jI05qSZ6-MdQxfnTQvNmnLsJcbI",
        "jkt": "yvbpRtexB30E4li5jI05qSZ6-MdQxfnTQvNmnLsJcbI"
      }
    ]
  },
  {
    "agentId": "heavysearchbot",
    "operator": "HeavySearch",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://heavysearch.net",
    "directoryUrl": "https://heavysearch.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "heavysearch.net"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ldk3Qze9nKTBrhXDaI_j5XoX-nJLbxyBnePGNYShaNM",
        "alg": "EdDSA",
        "jkt": "x3ovof1smNKth2dmUTjGAgM2cQxxNmlOpDtS74E4MHk"
      }
    ]
  },
  {
    "agentId": "hecbot",
    "operator": "Check Point Software Technologies Ltd.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.checkpoint.com",
    "directoryUrl": "https://www.checkpoint.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.checkpoint.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "j9hV7UW45oDC4JFCfKu6gMkZ03786TO_-0wXqNr09a8",
        "alg": "EdDSA",
        "kid": "XgfEjTcLRZmf41AOiuFHmgPS5BWlkohq9Pec7Xo3tRI",
        "jkt": "XgfEjTcLRZmf41AOiuFHmgPS5BWlkohq9Pec7Xo3tRI"
      }
    ]
  },
  {
    "agentId": "hejresearchbot",
    "operator": "Lila",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.hej6666.cn",
    "directoryUrl": "https://www.hej6666.cn/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.hej6666.cn"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "k0EeghvjyB58UUItHxC3ol37hHfwiRaR_c91BkoOzJU",
        "alg": "EdDSA",
        "jkt": "XSj-fcWdsOoDLdKlCKJTnX3W9fAx9pLEG0s30DnCbNg"
      }
    ]
  },
  {
    "agentId": "helix",
    "operator": "Neurastack",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.neurastack.com",
    "directoryUrl": "https://app.neurastack.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.neurastack.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "l_Ao8RCygUeEKeveRnJxv4CJTfO8q9GqVJn5W7C4CCA",
        "alg": "EdDSA",
        "jkt": "-0yDNJcJYcwQ4mPR32lsUQIW8cItlwfGaLHCmvFFIWQ"
      }
    ]
  },
  {
    "agentId": "hellojs_agent",
    "operator": "Huankui Chen",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.hellojs.online",
    "directoryUrl": "https://agent.hellojs.online/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.hellojs.online"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "SfTR-KLXbxmEm-b586T23sO3oziBhwHomRMVRpzuhbM",
        "alg": "EdDSA",
        "kid": "33ckvm4oksNlLziEBB3g9LWURPx05-XUx5z16YepBTw",
        "jkt": "33ckvm4oksNlLziEBB3g9LWURPx05-XUx5z16YepBTw"
      }
    ]
  },
  {
    "agentId": "hemerolabbot",
    "operator": "Hemerolab",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://hemerolab.com",
    "directoryUrl": "https://hemerolab.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "hemerolab.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fzNGdG8dkfv44Q3WjiPK__UE1hiCmx-QHP45tOG6RlU",
        "alg": "EdDSA",
        "jkt": "SWpmb44ed1ayYVqJY_2-uwljV0AcQz3oeJm0Kqlv7hk"
      }
    ]
  },
  {
    "agentId": "henry_shopping_agent",
    "operator": "Henry Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.henrylabs.ai",
    "directoryUrl": "https://www.henrylabs.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.henrylabs.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "glCYrDDomAcFb_-dhrMYY14_ogGpj4XWZPHI6rxi8YM",
        "alg": "EdDSA",
        "kid": "qTHUBf7EC_LRRSojcmjpqPnZmn8-c2UmNTY8WY7xSR0",
        "nbf": 1735689600,
        "exp": 1796566962,
        "jkt": "qTHUBf7EC_LRRSojcmjpqPnZmn8-c2UmNTY8WY7xSR0"
      }
    ]
  },
  {
    "agentId": "hikashop_support_agent",
    "operator": "Hikari Software",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.hikashop.com",
    "directoryUrl": "https://agent.hikashop.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.hikashop.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Akq6oDzhQCqYrttz1ijqN2-z6FVB53mL3YrbYEu2Tzw",
        "alg": "EdDSA",
        "jkt": "t7WWdU7CujsjaYotNlkJKenSHSwK7gJUeDYbd0w9_78"
      }
    ]
  },
  {
    "agentId": "hobbydex_crawler",
    "operator": "Hobbydex",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://hobbydex.com",
    "directoryUrl": "https://hobbydex.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "hobbydex.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "g_6Xx6-XrGtOdnLakrPghSfJqoHl741370LEN5iX_pw",
        "alg": "EdDSA",
        "kid": "WsEm09fJOh9aKQpR9MLuIPWiT_TCsbNk79kruzYbhmA",
        "jkt": "WsEm09fJOh9aKQpR9MLuIPWiT_TCsbNk79kruzYbhmA"
      }
    ]
  },
  {
    "agentId": "homininbot",
    "operator": "Hominin",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://hominin.com",
    "directoryUrl": "https://hominin.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "hominin.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nWW9ca31ElOROMf_Pms-t6puabvqLqfFKvfIQhbOnr8",
        "alg": "EdDSA",
        "jkt": "zYVITVG57roanfAUyz94lPIx4XF7KzQPYYd5RNj-wQ8"
      }
    ]
  },
  {
    "agentId": "hostingmebot",
    "operator": "HostingMe",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ns1.hosting-me.net",
    "directoryUrl": "https://ns1.hosting-me.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ns1.hosting-me.net"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ROAV_2W7dKzrlRZgjiyEA2OhaAQyylTXx6-p1b_q5xc",
        "alg": "EdDSA",
        "jkt": "q8vQJtJTmtkgNxpAXwtkTqRfuU-6DjULHEpmm1HUoNU"
      }
    ]
  },
  {
    "agentId": "hostnest_publisher",
    "operator": "HostNest",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.hostnest.ai",
    "directoryUrl": "https://agent.hostnest.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.hostnest.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Q2phyenSgBmA0-YZe5d19up7mW2EKFcVi2CdNQphvI4",
        "alg": "EdDSA",
        "jkt": "3hotP6R0ysqBerjAFMMU3v3bKwDMsV6IAlmZ-XSDE50"
      }
    ]
  },
  {
    "agentId": "hostsherlock_crawler",
    "operator": "HostSherlock",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.hostsherlock.com",
    "directoryUrl": "https://www.hostsherlock.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.hostsherlock.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fKE1CGGjGGpX8TW26ffdDIfC67pCxJ8lLbN3XmVvgvg",
        "alg": "EdDSA",
        "kid": "dWeWzXMyzJdKL6KK0h_YVWgRGA2X8QMsgISwHRGBaQw",
        "jkt": "dWeWzXMyzJdKL6KK0h_YVWgRGA2X8QMsgISwHRGBaQw"
      }
    ]
  },
  {
    "agentId": "howlopsmonitor",
    "operator": "HowlOps",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://howlops.com",
    "directoryUrl": "https://howlops.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "howlops.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fKiK6PfbftCAKRHlyN9JI0eu5i1G1KDylBqOaHShS-M",
        "alg": "EdDSA",
        "kid": "XYg7bNXFbZmq6an84_IVlm1JCvVgeaiIG-H5w4I-oow",
        "jkt": "XYg7bNXFbZmq6an84_IVlm1JCvVgeaiIG-H5w4I-oow"
      }
    ]
  },
  {
    "agentId": "hrn_bot",
    "operator": "Human Rights News",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.human-rights.news",
    "directoryUrl": "https://api.human-rights.news/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.human-rights.news"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RKKwthPEZnlG0UAfRbXBgZOoBLPewzQoUUEt8acOcJA",
        "alg": "EdDSA",
        "kid": "mzz3TlE0_TjpHUiAA4tO8WIkLRuyo-CqaqUMn_5ccEs",
        "jkt": "mzz3TlE0_TjpHUiAA4tO8WIkLRuyo-CqaqUMn_5ccEs"
      }
    ]
  },
  {
    "agentId": "humansourcer_scraper",
    "operator": "HumanSourcer",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.humansourcer.com",
    "directoryUrl": "https://www.humansourcer.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.humansourcer.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "MqycmBPXyndm2utDLoLkbV1nY_Hbj2RvYcmbw4iTxrs",
        "alg": "EdDSA",
        "jkt": "6gX8Ui-A0htmoFUQNG6UgcGm3v8NS-bNxhJPQIoNjHQ"
      }
    ]
  },
  {
    "agentId": "hunter_logos",
    "operator": "Hunter Web Services, Inc",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://logos.hunter.io",
    "directoryUrl": "https://logos.hunter.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "logos.hunter.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nfHoPtT1oueodHg495kDZ0GjkL11ypZQZDZh8T3iTmo",
        "alg": "EdDSA",
        "kid": "XUTOys9wNKm3RByyxfcfro3tDfFZfOzkCDoAK-Usp_k",
        "jkt": "XUTOys9wNKm3RByyxfcfro3tDfFZfOzkCDoAK-Usp_k"
      }
    ]
  },
  {
    "agentId": "hyperbrowser",
    "operator": "Hyperbrowser",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.hyperbrowser.ai",
    "directoryUrl": "https://www.hyperbrowser.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.hyperbrowser.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pJ-wqHTSfBNrUQdDLYpvit3d0iqmm7bUvc_pGitCZTg",
        "alg": "EdDSA",
        "kid": "YePX0F4cxl-0mgI3Z18LFJT8WB8KfTeKXF7oQnzqjBs",
        "jkt": "YePX0F4cxl-0mgI3Z18LFJT8WB8KfTeKXF7oQnzqjBs"
      }
    ]
  },
  {
    "agentId": "hyrercrm_competitorjobmonitor",
    "operator": "Hyrer",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.hyrer.io",
    "directoryUrl": "https://app.hyrer.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.hyrer.io"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "TxmXYo7kmSobw1PVIdd4HFy7dSC14ZUnbPplyDz-pjM",
        "alg": "EdDSA",
        "jkt": "izuRS3O1QxZ7hDiXvny7lDziu3A_MF1dWkS3cMcSc7M"
      }
    ]
  },
  {
    "agentId": "idea89_assistant",
    "operator": "idea89",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawl-relay.idea89.com",
    "directoryUrl": "https://crawl-relay.idea89.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawl-relay.idea89.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2dBZow1VF8C9yXo76Ls8uxgqMUqvF0n-QscFZ8Drd_U",
        "alg": "EdDSA",
        "kid": "K6frp8BRhTkNwgUFp4mRLKChZ7NIltBfAyu8AeLA4gI",
        "jkt": "K6frp8BRhTkNwgUFp4mRLKChZ7NIltBfAyu8AeLA4gI"
      }
    ]
  },
  {
    "agentId": "imonubot",
    "operator": "Imonu",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.imonu.com",
    "directoryUrl": "https://www.imonu.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.imonu.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xa3NJKsQlAgflG4tKtKLHRRG7fiLj_dxzmS15v1h_Uk",
        "alg": "EdDSA",
        "jkt": "91pHrSlGYyP_tt9lBD_SIUHt15FoQMIeKGCDc7vELZk"
      }
    ]
  },
  {
    "agentId": "impactcindagent",
    "operator": "Impact",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cind-crawler.impact.com",
    "directoryUrl": "https://cind-crawler.impact.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cind-crawler.impact.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rky5XNEAfStmklApV4pWUDEAvarUVSpH0w0TwU-bMP4",
        "alg": "EdDSA",
        "kid": "FvNNgiOHfJ5CXqucL-IB8_pP9xnThYRtAaI6vo-KX48",
        "nbf": 1781776140,
        "jkt": "FvNNgiOHfJ5CXqucL-IB8_pP9xnThYRtAaI6vo-KX48"
      }
    ]
  },
  {
    "agentId": "inclusifybot",
    "operator": "Inclusify",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://inclusifyapp.com",
    "directoryUrl": "https://inclusifyapp.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "inclusifyapp.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kdEn2v5xTDrun3FBbugjhkzIJSKyKhgdvebyWIWJo0Y",
        "alg": "EdDSA",
        "jkt": "JwGg6s730b0JTHs8o9B1M-K54L1eSj_ZGnC_GHSidcI"
      }
    ]
  },
  {
    "agentId": "indexrisebot",
    "operator": "IndexRise",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.indexrise.tech",
    "directoryUrl": "https://app.indexrise.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.indexrise.tech"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qnsSEBUXwU2Eka2ECdlDi2Ql6bcG2zuUqE8mPIyF6E8",
        "alg": "EdDSA",
        "jkt": "6WAGDsr1sY1OGtEd4ESbf8uH-8kQ1uNjUsjkZko1u9c"
      }
    ]
  },
  {
    "agentId": "informujemebot",
    "operator": "BIC Brno spol. s r.o.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://informuje.me",
    "directoryUrl": "https://informuje.me/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "informuje.me"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dYAXyFooP5i2Syyz2sRXz0IueBnSx_g4pFVb-yHLEjo",
        "alg": "EdDSA",
        "jkt": "etNh_j-rw10dBHSc6itzv0a9KovYHljC-CrRHsDRcM0"
      }
    ]
  },
  {
    "agentId": "infranest_monitor",
    "operator": "InfraNest",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.infranest.io",
    "directoryUrl": "https://api.infranest.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.infranest.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zCHzVw2EeiOfPa9O-s3_dqQfeKsTqtqdXw7ENFy1pD4",
        "alg": "EdDSA",
        "kid": "SfhElJEkVLP3SSQUtJoElWdAEwu5yEHqd-MjpfAeJM0",
        "jkt": "SfhElJEkVLP3SSQUtJoElWdAEwu5yEHqd-MjpfAeJM0"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4tAawUTiH5dCTio7Bo-yA4E2QFkEagOaJQY7SIY0xkc",
        "alg": "EdDSA",
        "kid": "sDmpKR0wpslDdcwH_eIQsj-cp1C-42hs3859Weg1D9Q",
        "jkt": "sDmpKR0wpslDdcwH_eIQsj-cp1C-42hs3859Weg1D9Q"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "d7dIDvqQ7LetVzhkrLQwa3gS6LyKD30yv6tzNU9kWbA",
        "alg": "EdDSA",
        "kid": "i3pdwu0w9gsnAusCDsAOrcMuLbaqAcYeul42YRauQ2s",
        "jkt": "i3pdwu0w9gsnAusCDsAOrcMuLbaqAcYeul42YRauQ2s"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rVEiXQMx6HV3xNhbAe6rU2YiPXZNSTcWCTvSpZfzFdI",
        "alg": "EdDSA",
        "kid": "JWft0dlYwxFp3Ydx0UCG0WYnmwOYwBXRt-P19WWfpvQ",
        "jkt": "JWft0dlYwxFp3Ydx0UCG0WYnmwOYwBXRt-P19WWfpvQ"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8rkYp2LtdGcnNRo3tNZXs49DhPoHE8-e4vDF8Dxzmzs",
        "alg": "EdDSA",
        "kid": "NtAiEu2L_64CMmA-uic6NSqlYD5z8JM5Z0nzbYB4dgw",
        "jkt": "NtAiEu2L_64CMmA-uic6NSqlYD5z8JM5Z0nzbYB4dgw"
      }
    ]
  },
  {
    "agentId": "inletsbot",
    "operator": "InletsAI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.inlets.ai",
    "directoryUrl": "https://crawler.inlets.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.inlets.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "aQKFi0RghrsKVCaCFsQeAJw4wwHz9DveePh5fEvBzKg",
        "alg": "EdDSA",
        "kid": "_OIvZHPgi1MNQfgwbXeSe_5dcWzwrZpE2MJ_iXC3uO0",
        "jkt": "_OIvZHPgi1MNQfgwbXeSe_5dcWzwrZpE2MJ_iXC3uO0"
      }
    ]
  },
  {
    "agentId": "innmonitorbot",
    "operator": "Demetrio Triglia",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://innmonitor.com",
    "directoryUrl": "https://innmonitor.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "innmonitor.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "inovvo_site_classifier",
    "operator": "Inovvo, LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://classifier-auth.inovvo.com",
    "directoryUrl": "https://classifier-auth.inovvo.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "classifier-auth.inovvo.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ylzHhBEtPGeGX4DeqOIyJTYImi2HM6fqsjkhr7t59qs",
        "alg": "EdDSA",
        "jkt": "oz10Uen3xb8ChmyxUviZ25V-mCoDPkOE_fu5fC-sGQI"
      }
    ]
  },
  {
    "agentId": "inprocess_browser",
    "operator": "InProcess",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://studio.inprocess.ai",
    "directoryUrl": "https://studio.inprocess.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "studio.inprocess.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yOF3lJtvqUARaTNzVacnCmW5G2qTrD8lvnoQyB0e_v0",
        "alg": "EdDSA",
        "jkt": "qzrzIyVoaF_ynTA31sTgMHV3xxGy3N-NsP_c8XYmcU8"
      }
    ]
  },
  {
    "agentId": "insajtsbot",
    "operator": "Insajts",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://insajts.se",
    "directoryUrl": "https://insajts.se/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "insajts.se"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "inspimarkbot",
    "operator": "InspiMark LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://inspimark.com",
    "directoryUrl": "https://inspimark.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "inspimark.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "a4w-sHck4TUK28DeeuifrnizscZe1c0r3Toa3fR3sWw",
        "alg": "EdDSA",
        "jkt": "9SaF1KrLxoSJXMhIJLEpUJgtEeuNNLJYblfk37WdOCc"
      }
    ]
  },
  {
    "agentId": "instaclaw",
    "operator": "InstaClaw",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://instaclaw.io",
    "directoryUrl": "https://instaclaw.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "instaclaw.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "D6WQo-8uE7Zs3T2kfUGmCh6_0wWFv5HbE29X357nE3A",
        "alg": "EdDSA",
        "kid": "lW0zDG7u1U9Cqi8xK8JMh2_67n6BZMSrFVc8PsFu86Q",
        "jkt": "lW0zDG7u1U9Cqi8xK8JMh2_67n6BZMSrFVc8PsFu86Q"
      }
    ]
  },
  {
    "agentId": "instantaigurubot",
    "operator": "instantAIguru",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://instantaiguru.com",
    "directoryUrl": "https://instantaiguru.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "instantaiguru.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kc0KTBI81B5t21bDvr07_y9dmaBrQB2CJFgeNWgw9Ks",
        "alg": "EdDSA",
        "kid": "k6IJ2uDsDRkxJjn1PzHePUBpDwIasZtUcCJfEuUu0Vg",
        "jkt": "k6IJ2uDsDRkxJjn1PzHePUBpDwIasZtUcCJfEuUu0Vg"
      }
    ]
  },
  {
    "agentId": "interfere",
    "operator": "Interfere, Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://interfere.com",
    "directoryUrl": "https://interfere.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "interfere.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wZM0rKhSQ7Wtt0lYbjsCFSiCzBxvpv2nIGR7rXMhqN0",
        "alg": "EdDSA",
        "kid": "S5hjijZ_e_kvXonVXe3ryg6OitrCRXFAdLtlAIl3Vpk",
        "jkt": "S5hjijZ_e_kvXonVXe3ryg6OitrCRXFAdLtlAIl3Vpk"
      }
    ]
  },
  {
    "agentId": "invinitedatabot",
    "operator": "Invinite GmbH",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.outraday.org",
    "directoryUrl": "https://bot.outraday.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.outraday.org"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "ironscout",
    "operator": "IronScout",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.ironscout.ai",
    "directoryUrl": "https://www.ironscout.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.ironscout.ai"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "isittracking",
    "operator": "Digital Bees Hive, MB",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://isittracking.com",
    "directoryUrl": "https://isittracking.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "isittracking.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "CBTWnVkcLTG0cAZW2vQxGnwJyI-HXGdQUdcsbhlJEQ8",
        "alg": "EdDSA",
        "jkt": "u0uLY7YR9kgvZZVtnarSIlt2nIjyT2BYBaaqV1vxTWE"
      }
    ]
  },
  {
    "agentId": "isonai_user",
    "operator": "EPITHRE.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.isonai.com",
    "directoryUrl": "https://www.isonai.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.isonai.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ey8Sb4XONbAx_7NXcjhZXgk4gnAbMYbEojo6XJBOwhI",
        "alg": "EdDSA",
        "jkt": "QGts4li_MhDkYL7FuskUdQDatXu31qrKSCJRjXDWlG8"
      }
    ]
  },
  {
    "agentId": "isonsearchbot",
    "operator": "EPITHRE.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://search.isonai.com",
    "directoryUrl": "https://search.isonai.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "search.isonai.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "t_iaNPu2RFGwTpzVDF4WQssq3hI8JSWL8q_TKih0LpE",
        "alg": "EdDSA",
        "jkt": "mc9bK6tMW810TdBeBWSs-BIsm-9eFBcaKv-8aQzFUOs"
      }
    ]
  },
  {
    "agentId": "iwarchives_bot",
    "operator": "IWArchives",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://iwarchives.com",
    "directoryUrl": "https://iwarchives.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "iwarchives.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pAffPmLmrUKjvhpYdGRaY3bRGatz6-JqJWRx8S5tU1U",
        "alg": "EdDSA",
        "kid": "Pb8YMfH-psxO-IyA6cyOTCUKBBxrO9YUL_zZxJ1lECk",
        "jkt": "Pb8YMfH-psxO-IyA6cyOTCUKBBxrO9YUL_zZxJ1lECk"
      }
    ]
  },
  {
    "agentId": "iztok",
    "operator": "ZETA-RETICULI.AI INC.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://iztok.ai",
    "directoryUrl": "https://iztok.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "iztok.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "lfyBayhdCr2g6NcUtuNMStyTnHjjkEpcMwnq8meaWew",
        "alg": "EdDSA",
        "kid": "NGH4GknDryD9_4CUFSfSVDhWWnYzvZhZExB7Oj2bxCQ",
        "jkt": "NGH4GknDryD9_4CUFSfSVDhWWnYzvZhZExB7Oj2bxCQ"
      }
    ]
  },
  {
    "agentId": "jellybot",
    "operator": "Jelly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.imjelly.net",
    "directoryUrl": "https://crawler.imjelly.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.imjelly.net"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "u-nZIszFFtAxvuNnUafqwpdhMjX9tD7cG2KAFocapTA",
        "alg": "EdDSA",
        "kid": "IfitQCwmi1bSi6oJpCwh7pTfkPU_XayFolIK8Zy2LAg",
        "jkt": "IfitQCwmi1bSi6oJpCwh7pTfkPU_XayFolIK8Zy2LAg"
      }
    ]
  },
  {
    "agentId": "jina_reader",
    "operator": "Jina AI by Elastic",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://r.jina.ai",
    "directoryUrl": "https://r.jina.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "r.jina.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "c84eH3Gj-krpg7ZYefnj6E-DmjCwYb5e1Hn4M0rIoKE",
        "alg": "EdDSA",
        "kid": "9GKnqHeo5IGUIDEF9Xih_My3PdsakxxivPElmoA8vSs",
        "jkt": "9GKnqHeo5IGUIDEF9Xih_My3PdsakxxivPElmoA8vSs"
      }
    ]
  },
  {
    "agentId": "jittybot",
    "operator": "Get Complete LTD",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://jitty.com",
    "directoryUrl": "https://jitty.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "jitty.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4AtWIgp8h8j_EMDcy8evc4m3m9iSnupm3nifi4FuQc8",
        "alg": "EdDSA",
        "jkt": "QOe-V3JSFM2O71W20g3YYCOhjxJKlftvneBXgmoniYc"
      }
    ]
  },
  {
    "agentId": "jobbot",
    "operator": "Jeremy M",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://imperiumsolis.org",
    "directoryUrl": "https://imperiumsolis.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "imperiumsolis.org"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "jobluvo_apply_agent",
    "operator": "Jobluvo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://jobluvo.com",
    "directoryUrl": "https://jobluvo.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "jobluvo.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WzYvJYysGObc6BJifnSxod5ORtGBICiLtyk78kxApIw",
        "alg": "EdDSA",
        "jkt": "0KQB8UoA0TZraHN4MLqFDLGfjHnJWbt-g9508pYksOk"
      }
    ]
  },
  {
    "agentId": "jobseqbot",
    "operator": "Chmura Economics & Analytics",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://jobseqbot.public.aks.chmura.com",
    "directoryUrl": "https://jobseqbot.public.aks.chmura.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "jobseqbot.public.aks.chmura.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0DQLsKWUBT3Y3yfewPY5J1M4u2Ey0ALmx777KCyS34E",
        "alg": "EdDSA",
        "jkt": "GMUSMauRwM8upTwRroTSd0ZGZTWeizaPvteiwZM6dSY"
      }
    ]
  },
  {
    "agentId": "joinue_venue_sync",
    "operator": "Joinue",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://joinue.com",
    "directoryUrl": "https://joinue.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "joinue.com"
    ],
    "category": "link_preview",
    "keys": []
  },
  {
    "agentId": "joshternet_joshbot",
    "operator": "Joshternet",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://joshternet.org",
    "directoryUrl": "https://joshternet.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "joshternet.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "9dJn4C8X1PJoV-S_AfnGu0NaU77KU4hBekx_cih3pwk",
        "alg": "EdDSA",
        "jkt": "B3kw3Kq4FrlkNQsfLnJQtpxkSFaS7yeL2DP8sMerlws"
      }
    ]
  },
  {
    "agentId": "kalicartglobalbot",
    "operator": "KaliCart",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://global.kalicart.com",
    "directoryUrl": "https://global.kalicart.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "global.kalicart.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0hr-77ir08WtT-YXpKS2WTGwV9vOPZetYGCL3Z2o7Hg",
        "alg": "EdDSA",
        "jkt": "TW48z_ULnDRBKxizvzIIaaJdFOSyV_jxl-2ohOCcS7Y"
      }
    ]
  },
  {
    "agentId": "kamatabot",
    "operator": "Kamata",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.kamata.ai",
    "directoryUrl": "https://api.kamata.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.kamata.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nrqJvlDdtNIEjv-pN7XVjiCqA-yVQIJN7bW9dAD3e08",
        "alg": "EdDSA",
        "jkt": "H4wJZnId4-UhC7MOpSIEhJRJxZ5emxWorHYCTNsEy-U"
      }
    ]
  },
  {
    "agentId": "kargoentegrator",
    "operator": "GurmeHub",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.kargoentegrator.com",
    "directoryUrl": "https://app.kargoentegrator.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.kargoentegrator.com"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "karsilastirmabot",
    "operator": "karsilastirma.io",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://karsilastirma.io",
    "directoryUrl": "https://karsilastirma.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "karsilastirma.io"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "iyeKHQOsO9fjb588IRjDygj_6JM0aMH1P85JTsLAs5g",
        "alg": "EdDSA",
        "jkt": "se4E6Wbkq_oaQz-aIsa4W1BP1x3Zer8ufnz2okfUGX4"
      }
    ]
  },
  {
    "agentId": "kater",
    "operator": "kater",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.kater.me",
    "directoryUrl": "https://api.kater.me/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.kater.me"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vo3JKBWm-lwLUtxiUDhmEfaJCYx7iT_hofs-BReItJs",
        "alg": "EdDSA",
        "jkt": "y6cqbdUT6BJntpn5jo5Z6Y-xIsUP7YGCecm93dOwdx4"
      }
    ]
  },
  {
    "agentId": "katlabot",
    "operator": "Katla",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://katla.app",
    "directoryUrl": "https://katla.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "katla.app"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QrOfjOwhCkgfclgY56PoQrv_ixl4STumzaM5HA0t2i8",
        "alg": "EdDSA",
        "jkt": "BhRYJClXaLOwM01FhEXdpmCqtnwD5W0N8grXbAsd13E"
      }
    ]
  },
  {
    "agentId": "kebo_guard",
    "operator": "Kebo Mods",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://guard.kebo-mods.de",
    "directoryUrl": "https://guard.kebo-mods.de/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "guard.kebo-mods.de"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "keldannewscrawler",
    "operator": "Keldan ehf.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://news-crawler.keldan.is",
    "directoryUrl": "https://news-crawler.keldan.is/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "news-crawler.keldan.is"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "PIZGKqPXUPx4ErSskJQSW1dhUCbtxNav7ebr1oAG_Pk",
        "alg": "EdDSA",
        "jkt": "spy8mi_krWR2P5g0B1qRppODacJpKXk20GaRO14Y2eY"
      }
    ]
  },
  {
    "agentId": "kernel",
    "operator": "Kernel",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.kernel.sh",
    "directoryUrl": "https://www.kernel.sh/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.kernel.sh"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WhdL2q4SMzbMglGUpJ0CaOZYSpbXbhoqG2VKqLrNJFs",
        "alg": "EdDSA",
        "kid": "5z6F4EJybUfoygglZXiAYaS6O1GU8hA1JrA-m7lGURM",
        "nbf": 1795960465,
        "exp": 1795964065,
        "jkt": "5z6F4EJybUfoygglZXiAYaS6O1GU8hA1JrA-m7lGURM"
      }
    ]
  },
  {
    "agentId": "kernel_search",
    "operator": "Kernel Technologies, Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://search.bot.kernel.sh",
    "directoryUrl": "https://search.bot.kernel.sh/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "search.bot.kernel.sh"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "TWK3i4z2eL0p9OPboi1fVGVu1xfwlyVXiIiZVmxiOnk",
        "alg": "EdDSA",
        "kid": "BIHzNFi0HX0GN8Hp63CgaVIYBDAbYSW6uur7e72WhMg",
        "nbf": 1795960750,
        "exp": 1795964350,
        "jkt": "BIHzNFi0HX0GN8Hp63CgaVIYBDAbYSW6uur7e72WhMg"
      }
    ]
  },
  {
    "agentId": "kiasupricebot",
    "operator": "KiasuPrice",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://kiasuprice.com",
    "directoryUrl": "https://kiasuprice.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "kiasuprice.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Gu9WibALMrdi5oqhD82V9FZ1fMg2WkTXSqmW4n_ZnrY",
        "alg": "EdDSA",
        "kid": "rQG9Uhf-wo0JexyBGQ8803NhXh9lwveU6FcEJBzLwRU",
        "jkt": "rQG9Uhf-wo0JexyBGQ8803NhXh9lwveU6FcEJBzLwRU"
      }
    ]
  },
  {
    "agentId": "kittenproxy",
    "operator": "Vitaliy Vasylenko",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://webproxy.vitalvas.com",
    "directoryUrl": "https://webproxy.vitalvas.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "webproxy.vitalvas.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kCQy16tEq8stckqQXams9UMiCChiV6TPiNpqQE5uwBA",
        "alg": "EdDSA",
        "kid": "a1Zjhd4mqHns6RK2bUwia1C_8OnY_mAR0ZIfjTsm-rA",
        "nbf": 1788220800,
        "exp": 1851379200,
        "jkt": "a1Zjhd4mqHns6RK2bUwia1C_8OnY_mAR0ZIfjTsm-rA"
      }
    ]
  },
  {
    "agentId": "klaviyoaibot",
    "operator": "Klaviyo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.klaviyo.com",
    "directoryUrl": "https://www.klaviyo.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.klaviyo.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "V4t9QNYPmqTsfMcKVk0g6XhZ6k8FwnL-gIfPet9sohE",
        "alg": "EdDSA",
        "jkt": "UcGYqoVGUU1pQTMaGP83yHRtZB56Eu9owg91DWDRge0"
      }
    ]
  },
  {
    "agentId": "klotibot",
    "operator": "Kloti",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://kloti.co",
    "directoryUrl": "https://kloti.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "kloti.co"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7PkEWZ6AgbCVmT6RlExEmT5vxR-gi4GKruwco4fwou4",
        "alg": "EdDSA",
        "jkt": "RXqUJ1G4agNbrbzZo3XZ3CVNl9BPioYr7Q0yxq8VSOk"
      }
    ]
  },
  {
    "agentId": "knifepricecheckbot",
    "operator": "KnifePriceCheck",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://knifepricecheck.com",
    "directoryUrl": "https://knifepricecheck.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "knifepricecheck.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "agmmWsHpWHTiOcHgoVyjd9zdsce0D04vYHZKz49IdvI",
        "alg": "EdDSA",
        "jkt": "DvW8OMtlCA8rfaHAKI-QMOseunEAxohrFbRNF0dkBv8"
      }
    ]
  },
  {
    "agentId": "knifewatcherbot",
    "operator": "BoNimbus LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://knifewatcher.com",
    "directoryUrl": "https://knifewatcher.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "knifewatcher.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "crQJ6BFvjVwKZ7Wv5Cwc5osUaPKvt5MzjExijCNakBk",
        "alg": "EdDSA",
        "kid": "IOBayYBcdrPdOIGmB4tlL1wIzQ8Ps2SlSS9mErifYnw",
        "jkt": "IOBayYBcdrPdOIGmB4tlL1wIzQ8Ps2SlSS9mErifYnw"
      }
    ]
  },
  {
    "agentId": "known_agent",
    "operator": "Known Agents",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://knownagents.com",
    "directoryUrl": "https://knownagents.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "knownagents.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GQxuYZmZIRlBlJsc0qzkASr1NR6bD8yqTy5ibMm2KDA",
        "alg": "EdDSA",
        "jkt": "lqiWWENNKAQ7AkVsWAzg67ZsCRRXVc4_SX8Qmh0SECw"
      }
    ]
  },
  {
    "agentId": "komerza",
    "operator": "UAB Komerza",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://komerza.com",
    "directoryUrl": "https://komerza.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "komerza.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ylWm4mU3_HkPeaNznB_1Z22g6bV2tjh0FJCvaX429rA",
        "alg": "EdDSA",
        "kid": "dO4pyl_l1cwaww9JGnDTwFk6NPXUAA8eSVP7JN1ltsM",
        "jkt": "dO4pyl_l1cwaww9JGnDTwFk6NPXUAA8eSVP7JN1ltsM"
      }
    ]
  },
  {
    "agentId": "kongi",
    "operator": "Kongi",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://kongi.co",
    "directoryUrl": "https://kongi.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "kongi.co"
    ],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "kpikit",
    "operator": "KPIKIT",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://kpikit.com",
    "directoryUrl": "https://kpikit.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "kpikit.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xeRt3OkQ0E4_2EqBoLo7AskIhF67yf1DFQPh2PJ1_sk",
        "alg": "EdDSA",
        "kid": "0P10SXuNp7inge5aJRA_tsb_EsJwbljFzXzU0Wc9Hvc",
        "jkt": "0P10SXuNp7inge5aJRA_tsb_EsJwbljFzXzU0Wc9Hvc"
      }
    ]
  },
  {
    "agentId": "krasabot",
    "operator": "krasa.one",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://krasa.one",
    "directoryUrl": "https://krasa.one/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "krasa.one"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GEWLlcAU0dMP2NOfu6zY8xzcNTrJ4dYZK1_gGf28S98",
        "alg": "EdDSA",
        "jkt": "KoPtcv7tbh8m3QP8LxtruhK8FMdGvoxwDs0LwSmP4lg"
      }
    ]
  },
  {
    "agentId": "kulakbot",
    "operator": "Kulak",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://kulak.shippe.rs",
    "directoryUrl": "https://kulak.shippe.rs/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "kulak.shippe.rs"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1BnWM-46AfY6tmlc77knWUdvr-Nwp8ds7MktYp_V9JM",
        "alg": "EdDSA",
        "kid": "rSpg3HZcAN8iA_1U4qVgRiKpVjdNpX04z2LAu67oX68",
        "jkt": "rSpg3HZcAN8iA_1U4qVgRiKpVjdNpX04z2LAu67oX68"
      }
    ]
  },
  {
    "agentId": "kulbybot",
    "operator": "Kulby",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawl.kulby.no",
    "directoryUrl": "https://crawl.kulby.no/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawl.kulby.no"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "MU0CuTMKur6onEFBpjBQpw3fvbtaqTh444X2qwu47go",
        "alg": "EdDSA",
        "kid": "DsfsESkA2_2g1LxKSzfL6WsvSRHZDovjgNPoGlWunuc",
        "jkt": "DsfsESkA2_2g1LxKSzfL6WsvSRHZDovjgNPoGlWunuc"
      }
    ]
  },
  {
    "agentId": "kylon_agent",
    "operator": "Pure Reason",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://kylon.io",
    "directoryUrl": "https://kylon.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "kylon.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "SZzj6swk9_CN5tToQ-PvWxxXztw_UZuBuvk6y6wEMnI",
        "alg": "EdDSA",
        "jkt": "uLn9CFeXkhwytpGl_3wcYRo84gfB7TyAPbDxRIx6fJE"
      }
    ]
  },
  {
    "agentId": "kyxstartbot",
    "operator": "KYXStart.Ai",
    "trustScope": "exact_uri",
    "canonicalAgentUri": "https://api.prod1.app.kyxstart.ai/tenants/manage/.well-known/http-message-signatures-directory",
    "directoryUrl": "https://api.prod1.app.kyxstart.ai/tenants/manage/.well-known/http-message-signatures-directory",
    "directoryHosts": [],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "l3r_research",
    "operator": "l3r",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://l3r.io",
    "directoryUrl": "https://l3r.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "l3r.io"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "CXBL2usGsIj_DngEuvGZZ6bETOBxnBKGiW_UKpJck5Q",
        "alg": "EdDSA",
        "kid": "MDBot5Tg5yQH8dgE7Zv4iT4xns35CdOjfxOq9cuMQyo",
        "jkt": "MDBot5Tg5yQH8dgE7Zv4iT4xns35CdOjfxOq9cuMQyo"
      }
    ]
  },
  {
    "agentId": "lane_agent",
    "operator": "Lane",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.getonlane.com",
    "directoryUrl": "https://agent.getonlane.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.getonlane.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uYdJlE86dU93k0kvAx7HjhTdm9cJi9O3s_y4DCvoSQw",
        "alg": "EdDSA",
        "kid": "BDDK5mT1_scgTAfFkEGPg0J0oexN7FAo9Wl_nywuh7I",
        "jkt": "BDDK5mT1_scgTAfFkEGPg0J0oexN7FAo9Wl_nywuh7I"
      }
    ]
  },
  {
    "agentId": "leasevelocitystudio",
    "operator": "Lease Velocity LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.leasevelocity.co",
    "directoryUrl": "https://www.leasevelocity.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.leasevelocity.co"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "tnmMYSwKYLegEWuYh5p4FBSfs8giwcPZERIJxbDdTSE",
        "alg": "EdDSA",
        "kid": "Pk6kjQc4K3-sLyQE9TgysDT50jb7HpDCEzYv2WTQtCs",
        "jkt": "Pk6kjQc4K3-sLyQE9TgysDT50jb7HpDCEzYv2WTQtCs"
      }
    ]
  },
  {
    "agentId": "leematulisagent",
    "operator": "Lee Matulis",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.leematulis.com",
    "directoryUrl": "https://agent.leematulis.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.leematulis.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "BJLsFOT9264ZVLORCuYV9eRucaT2UbX9E7FT0EtBi8M",
        "alg": "EdDSA",
        "kid": "Tr1pjjIA3k51JfeghEtxF1eJgQxHp1a02NNFNk1YUbs",
        "jkt": "Tr1pjjIA3k51JfeghEtxF1eJgQxHp1a02NNFNk1YUbs"
      }
    ]
  },
  {
    "agentId": "legisail",
    "operator": "Legisail",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://legisail.com",
    "directoryUrl": "https://legisail.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "legisail.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "tM8ao0wA0HNLU378cRav6ZaqKjXOq-xE43ptahLUt9E",
        "alg": "EdDSA",
        "kid": "VmZ50ukYiGkaDgHXmUb1FEaF2pkxWIg9jTL_HJR7s2w",
        "jkt": "VmZ50ukYiGkaDgHXmUb1FEaF2pkxWIg9jTL_HJR7s2w"
      }
    ]
  },
  {
    "agentId": "leslie_seta",
    "operator": "seta",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agents.stormshaker.com",
    "directoryUrl": "https://agents.stormshaker.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agents.stormshaker.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "e9qcZzQ8V8AOIMG2RyyCQAwSpb7XQtnbKX37-_2UD5o",
        "alg": "EdDSA",
        "kid": "gvzVio84mqFLHOmol66hJz_zWVvocOthSUnSbqTJgqk",
        "jkt": "gvzVio84mqFLHOmol66hJz_zWVvocOthSUnSbqTJgqk"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "b-O2ngBnVSumc6XuJ6GkmPbFGMERWCT-5RaWVkZf-48",
        "alg": "EdDSA",
        "kid": "9AtMoWFcQ5HunigjY-1dwLtR7fc_IPXsNBLABXp9xNQ",
        "jkt": "9AtMoWFcQ5HunigjY-1dwLtR7fc_IPXsNBLABXp9xNQ"
      }
    ]
  },
  {
    "agentId": "lesrezosbot",
    "operator": "LesRézos",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.lesrezos.fr",
    "directoryUrl": "https://api.lesrezos.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.lesrezos.fr"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-f94MEK0Vozl2fUepHFIwkfue2xRff-aDg4wlrVquDc",
        "alg": "EdDSA",
        "kid": "1wprkSd4YGRIbRcAOUYMZBOVF204920M7aShfZ1hWwE",
        "nbf": 1789295828,
        "jkt": "1wprkSd4YGRIbRcAOUYMZBOVF204920M7aShfZ1hWwE"
      }
    ]
  },
  {
    "agentId": "levies",
    "operator": "StayLevy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://levies.fyi",
    "directoryUrl": "https://levies.fyi/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "levies.fyi"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QL3nPn8jz1E3qHUp-jMugp23mgXBqvWouAqSYllwawk",
        "alg": "EdDSA",
        "jkt": "o7haMHkXGOkRR1fVbDzxOvlPW4NnoDv8b-kaaFdBjG8"
      }
    ]
  },
  {
    "agentId": "lexmount_browser",
    "operator": "Lexmount",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://web-bot.lexmount.cn",
    "directoryUrl": "https://web-bot.lexmount.cn/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "web-bot.lexmount.cn"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qKhpDuL8SPsKB-Dune1UwhzFZaAG55xJCsEIsgMfxwk",
        "alg": "EdDSA",
        "jkt": "P4adStIYw-DTXj8KlwREgRtbQvUvMpBUSM6rXuTHLb8"
      }
    ]
  },
  {
    "agentId": "lighthousemenubot",
    "operator": "MenuAccess",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.alexhawkins.dev",
    "directoryUrl": "https://api.alexhawkins.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.alexhawkins.dev"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "a6TuAV3_qOJxzVnSFy0mQxTbybs2ZwrC9JEk1lBriBU",
        "alg": "EdDSA",
        "jkt": "rBv2lLDyxbofYvP6EiDhPmOCf5wK3nZEc4estHclJ38"
      }
    ]
  },
  {
    "agentId": "lijstje_nl",
    "operator": "Digital Intelligence BV",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.lijstje.nl",
    "directoryUrl": "https://www.lijstje.nl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.lijstje.nl"
    ],
    "category": "link_preview",
    "keys": []
  },
  {
    "agentId": "liniebot",
    "operator": "linie.design",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://linie.design",
    "directoryUrl": "https://linie.design/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "linie.design"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "W3w1AUDtQjkZ2c6IjZUG44aorebuG7LsYKlyTRM1yY4",
        "alg": "EdDSA",
        "jkt": "be1VuKuy1-6Bx09l-dM_HTzs0R0FozBp7DhxetlVZqo"
      }
    ]
  },
  {
    "agentId": "link_cli",
    "operator": "Link",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.link.com",
    "directoryUrl": "https://api.link.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.link.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Hb4fMziVBVHkYBsb4SS6rGjiWjBsEa_Ny9TvsPUO47M",
        "alg": "EdDSA",
        "kid": "V_khXUprn_ogn4ISW47LoNMdWLnmmbQSpTNHunAy3d4",
        "jkt": "V_khXUprn_ogn4ISW47LoNMdWLnmmbQSpTNHunAy3d4"
      }
    ]
  },
  {
    "agentId": "linkoriabot",
    "operator": "Linkoria.io",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.linkoria.io",
    "directoryUrl": "https://app.linkoria.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.linkoria.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "bMx7EQvCzciZtCAsTUU8Lg89ucvhMaES0iMWVAyiC2g",
        "alg": "EdDSA",
        "jkt": "Re2EKInauKVhRBsaPp3NZDxX3nxvyh9BKFofShbg644"
      }
    ]
  },
  {
    "agentId": "listgembot",
    "operator": "ListGem",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://listgem.com",
    "directoryUrl": "https://listgem.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "listgem.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7M_2tEkwUumk-myOGF5da0HPLhP-P0ERWs_Wngsb5po",
        "alg": "EdDSA",
        "kid": "BqFOie5xqiRfXhgu4RUbFJpH9AkoiH-zIEA7uOmHq3A",
        "jkt": "BqFOie5xqiRfXhgu4RUbFJpH9AkoiH-zIEA7uOmHq3A"
      }
    ]
  },
  {
    "agentId": "livetickrbot",
    "operator": "Livetickr",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.livetickr.io",
    "directoryUrl": "https://app.livetickr.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.livetickr.io"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "VYqRx5q4FnGBqiiG3hbSIKbVA03WpNUO9bshJXRGqvw",
        "alg": "EdDSA",
        "jkt": "JYCPYuK2SkQwVlZ-cSzPvM6Pfh1IsibMMbS4ZlXHdGE"
      }
    ]
  },
  {
    "agentId": "livetrendbot",
    "operator": "Livetrend",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.livetrend.co",
    "directoryUrl": "https://bot.livetrend.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.livetrend.co"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QWtoCgS_YEW7ZKN6u9iqNUFdURsEg_9xBLucc-WM9Ks",
        "alg": "EdDSA",
        "jkt": "GuTylrCi6bx0_XvvALaNfYu1EVs8npuIZPiIecKDAJg"
      }
    ]
  },
  {
    "agentId": "llmauditorbot",
    "operator": "LLM Audit",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.llmaudit.ai",
    "directoryUrl": "https://www.llmaudit.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.llmaudit.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "jv5pcdQI1lFOALksqGG81Q-SB1HG8QGvyFeMP7G-aP8",
        "alg": "EdDSA",
        "jkt": "Z5RpqRQAOAiSeGxC9w96PMFN9n4SC-sNcLj5XfdKvAU"
      }
    ]
  },
  {
    "agentId": "loamierbot",
    "operator": "Loamier",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://loamier.com",
    "directoryUrl": "https://loamier.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "loamier.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "NE80FVDJMj3sZZUCSAjf90yN_lQnjJ6NXEbWdQ4g50s",
        "alg": "EdDSA",
        "jkt": "9G2l30ztfsfEim--s6tnoY3E_0pivOnLZ258_8IFYFg"
      }
    ]
  },
  {
    "agentId": "local_minutes_vermont",
    "operator": "Unknown",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.localminutes.org",
    "directoryUrl": "https://www.localminutes.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.localminutes.org"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "localbeatbot",
    "operator": "LocalBeat",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://localbeat.com",
    "directoryUrl": "https://localbeat.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "localbeat.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-cFsnjvFod0MfaLgRVDcvWmtLu1qHN1yNz07VDq7Cqw",
        "alg": "EdDSA",
        "kid": "ujfgwP4P76ayl45w2XNeVQU1IO2i0Asf-X3SftQekKg",
        "jkt": "ujfgwP4P76ayl45w2XNeVQU1IO2i0Asf-X3SftQekKg"
      }
    ]
  },
  {
    "agentId": "localeventsbot",
    "operator": "Local Events",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://localeventsmn.com",
    "directoryUrl": "https://localeventsmn.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "localeventsmn.com"
    ],
    "category": "link_preview",
    "keys": []
  },
  {
    "agentId": "lockleybot",
    "operator": "Lockley",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://lockley.ai",
    "directoryUrl": "https://lockley.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "lockley.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dfvLzMZwdcg1X6y2z2SrCeJrZiA7s21h5pMTptfWFTw",
        "alg": "EdDSA",
        "kid": "JJt99IDQ_MsB5Dx77PaR2iiUTkhRqdvjDTyEKU5cMIA",
        "jkt": "JJt99IDQ_MsB5Dx77PaR2iiUTkhRqdvjDTyEKU5cMIA"
      }
    ]
  },
  {
    "agentId": "lolavacancybot",
    "operator": "Lola",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.loopbaanlola.nl",
    "directoryUrl": "https://bot.loopbaanlola.nl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.loopbaanlola.nl"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "SqcAmTpUebBD2VH3kUrLP4phuLFRmlgpAPk3CROm9k4",
        "alg": "EdDSA",
        "jkt": "7Fs6s81sbMEyePAEc0sulYKlVSxxBhYg0tuGMdzbSsg"
      }
    ]
  },
  {
    "agentId": "lore_tennis_news_bot",
    "operator": "Marbir Digital",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.loretennis.com",
    "directoryUrl": "https://api.loretennis.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.loretennis.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "lSAb7TTo4X8EsnhAUZigErd80hn_Rp1mwH82oXFpnjQ",
        "alg": "EdDSA",
        "jkt": "nuPAUDx3KpB2afELCTdGfPHCZDwjav-2ZYmERGVy8QU"
      }
    ]
  },
  {
    "agentId": "loudestbot",
    "operator": "Loudest",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.loudest.news",
    "directoryUrl": "https://www.loudest.news/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.loudest.news"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "VAPwA5wvMfHxdTWLgoDQCPee-kFMwSIfy1pQCxQdQw0",
        "alg": "EdDSA",
        "jkt": "o48hsJGJvesEHIVUfUYCELj24fwX2T8Xb3SI292BS5U"
      }
    ]
  },
  {
    "agentId": "loudpixelbot",
    "operator": "LoudPixel",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://loudpixel.ai",
    "directoryUrl": "https://loudpixel.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "loudpixel.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dxfdUm6jU4v1YC3yYGGrplIM9vy6XryofZ1tmNuiz8M",
        "alg": "EdDSA",
        "kid": "I4zac4PBOFpXb5ciWIpq5N1LkY39KEBIPM3gmVosu5c",
        "jkt": "I4zac4PBOFpXb5ciWIpq5N1LkY39KEBIPM3gmVosu5c"
      }
    ]
  },
  {
    "agentId": "lumia",
    "operator": "Lumia Security",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://proxy.lumiasecurity.com",
    "directoryUrl": "https://proxy.lumiasecurity.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "proxy.lumiasecurity.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XSskbeLsEC2s74CPbQpoB-tz_U2jh4hi7JcIBAHQiLE",
        "alg": "EdDSA",
        "kid": "8vA5hgWhwOQW5lBYoZkJTl-qfU0E-EEWsrK5b4ta3Ik",
        "jkt": "8vA5hgWhwOQW5lBYoZkJTl-qfU0E-EEWsrK5b4ta3Ik"
      }
    ]
  },
  {
    "agentId": "lycos",
    "operator": "Lycos.fr",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://search.lycos.fr",
    "directoryUrl": "https://search.lycos.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "search.lycos.fr"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zS8We637j0Tj-qtlQAACW36_o1xib2BWbwZece29oU0",
        "alg": "EdDSA",
        "jkt": "r9bsNNqbAc6D7G6zjf8QWYnmMFQ1lMUS5Dcysm3I3_Y"
      }
    ]
  },
  {
    "agentId": "machiniobot",
    "operator": "Machinio",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.machinio.com",
    "directoryUrl": "https://www.machinio.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.machinio.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ljEOtkibX3AHeiG_m7zhSxVfz0Tt1XzJTnB9lkk6kcc",
        "alg": "EdDSA",
        "kid": "jnJI0JDL8DMS8fO_gODlVd5-OYIJuQM8IAw5WkuS8Js",
        "jkt": "jnJI0JDL8DMS8fO_gODlVd5-OYIJuQM8IAw5WkuS8Js"
      }
    ]
  },
  {
    "agentId": "macntrackbot",
    "operator": "MacNTrack",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://macntrack.app",
    "directoryUrl": "https://macntrack.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "macntrack.app"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "magekwikscanner",
    "operator": "4KTechnologies Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://scan.magekwik.com",
    "directoryUrl": "https://scan.magekwik.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "scan.magekwik.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "eIymNRv36HMpVdoYXW3eBmAnEY-xvzmzdk7wIbWI85g",
        "alg": "EdDSA",
        "jkt": "gjZM4Fy8xhd4kDbnz8d1S61JiulMYo4hZ5k8YP-GhKs"
      }
    ]
  },
  {
    "agentId": "maiabot",
    "operator": "MAIA Analytics",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.maia-analytics.com",
    "directoryUrl": "https://api.maia-analytics.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.maia-analytics.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "D3tWwgOzNE6s4MLhshgaIugfIh2m6Mq0yXMOLwIaC-Q",
        "alg": "EdDSA",
        "jkt": "9OSZtaGdw5v-i_Vrh0oNiMNhLNqH7EnXwgJ9q98qD2I"
      }
    ]
  },
  {
    "agentId": "manus_bot",
    "operator": "Manus",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.manus.im",
    "directoryUrl": "https://api.manus.im/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.manus.im"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KcGM6sqzNes25V0hn96KsrIwL6pbut1KQMGmyFwpboM",
        "alg": "EdDSA",
        "jkt": "Xk_eOiOd9LOoBlPDuVGzORLcYvjm7zxBkaYHFsP6J_I"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "HF5TYZyT5eGNdD_eMYcRNL7KWNUm2lxZmGQrRSbFEP8",
        "alg": "EdDSA",
        "jkt": "YdsRKBhpcfV4_n1kXCwzslhGlJzdfAPkjDvlkfgvZDc"
      }
    ]
  },
  {
    "agentId": "marge",
    "operator": "Bowman Consulting Group",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://marge.borcas.ai",
    "directoryUrl": "https://marge.borcas.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "marge.borcas.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "riKvS_WjGeI8y69kaM-mP19IV4oCCgd1pgKVTEc7blk",
        "alg": "EdDSA",
        "jkt": "zoSvTShIh8t7QT0tP2nUBMx7gZxrQmHHwAbsSgjqk-g"
      }
    ]
  },
  {
    "agentId": "marine_exchange_bot",
    "operator": "Marine Exchange",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://marineexchange.net",
    "directoryUrl": "https://marineexchange.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "marineexchange.net"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "_WtEuLnxH0sbgmdyqNccCNwvG6iYGL4h3LImCHRzkF4",
        "alg": "EdDSA",
        "jkt": "OlEdKhV7HorDhOSHp992pE89C5yW9e69jKicr-Tn-wA"
      }
    ]
  },
  {
    "agentId": "marker_io_scanner",
    "operator": "Marker.io",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.marker.io",
    "directoryUrl": "https://api.marker.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.marker.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0mUU3Ofk7nRlUOnSyIXXO-iio6MtCoYfZpxZD72p_a4",
        "alg": "EdDSA",
        "jkt": "E78i9vTuKXJLBzBXVSolyEiYRjuhYJNeejCELi1PRHc"
      }
    ]
  },
  {
    "agentId": "marketfaunabot",
    "operator": "Marketfauna",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://marketfauna-wba-directory.marketfauna.workers.dev",
    "directoryUrl": "https://marketfauna-wba-directory.marketfauna.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "marketfauna-wba-directory.marketfauna.workers.dev"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XmPA2ES_rjqaqSrHB2iSR-hpYsnSAMjGsAIEO73fp3c",
        "alg": "EdDSA",
        "jkt": "F1L6QDTZZUbg8vKM1PIxrvsrkychEG9PUGz76RJgP3w"
      }
    ]
  },
  {
    "agentId": "marketpagecapture",
    "operator": "Myers Media Group",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://sitebuilder.marketpage.com",
    "directoryUrl": "https://sitebuilder.marketpage.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "sitebuilder.marketpage.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qwBgokt3gYzTZAZj07qddl4JhV0kG8mPcojo6K66-qk",
        "alg": "EdDSA",
        "jkt": "5FEyAhOUkhWFmnKEoj34hUDywPeCyoo5At59PzHq5xU"
      }
    ]
  },
  {
    "agentId": "matsignalbot",
    "operator": "Jigg.AI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://matsignal.jigg.ai",
    "directoryUrl": "https://matsignal.jigg.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "matsignal.jigg.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6dYDppR3OcRehKDxi8ZEi3Znjm3cEkCHPGwylMQ_Cnk",
        "alg": "EdDSA",
        "kid": "YNRdzVYERRXEG_WxVRj78l4_0SCayAzohijxWIgDt_U",
        "jkt": "YNRdzVYERRXEG_WxVRj78l4_0SCayAzohijxWIgDt_U"
      }
    ]
  },
  {
    "agentId": "mazebolt_verified_bot_monitor",
    "operator": "Mazebolt",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://webbotauth.ops-boltlabs.com",
    "directoryUrl": "https://webbotauth.ops-boltlabs.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "webbotauth.ops-boltlabs.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "HRl3AScRWWCNPZNU_xPyrtrc_njVfl9lmywWZnER7WE",
        "alg": "EdDSA",
        "jkt": "Ph2nwqEw9pNswqOmojLT_gXVW2pO_jL8K3NUrSz_xVk"
      }
    ]
  },
  {
    "agentId": "mdos_bot",
    "operator": "Mr Digital Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mdos.ai",
    "directoryUrl": "https://mdos.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mdos.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "u_VsvwPgiZg5nhBwhSad4iGx5Enu8lugVAoT2dps2fk",
        "alg": "EdDSA",
        "kid": "boGDgOnLSx7DtGhSAnNZB6e9lYAkIo6D0M078hJ8agY",
        "jkt": "boGDgOnLSx7DtGhSAnNZB6e9lYAkIo6D0M078hJ8agY"
      }
    ]
  },
  {
    "agentId": "mechaledgerbot",
    "operator": "MechaLedger",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mechaledger.com",
    "directoryUrl": "https://mechaledger.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mechaledger.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "f78aaJbS6BgXV8p96_BDmzrPFqbL6T5WOyRmV5CTQno",
        "alg": "EdDSA",
        "jkt": "7HJrne2ODZY67C7-RU0U3GbUbEQh_DGICWCllkSDE6I"
      }
    ]
  },
  {
    "agentId": "mediaboardbot",
    "operator": "Mediaboard",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://media.mediaboard.com",
    "directoryUrl": "https://media.mediaboard.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "media.mediaboard.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ebRDRAvop6QokR_NZEnadlE2bkAMswDOA7w5crfwQFQ",
        "alg": "EdDSA",
        "kid": "KSMPkMPIFeCbMXJ3qJ8wHpW9RPPkgqQ7pW9Mh24G4Eg",
        "jkt": "KSMPkMPIFeCbMXJ3qJ8wHpW9RPPkgqQ7pW9Mh24G4Eg"
      }
    ]
  },
  {
    "agentId": "mentubot",
    "operator": "Mentu",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mentu.it",
    "directoryUrl": "https://mentu.it/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mentu.it"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KL6l6eWBLEF9dLfc5s64xnQ02UiFqk1pMcYTru0Glvo",
        "alg": "EdDSA",
        "jkt": "6trX52CxTfCwZVb72p41XZrKuXO7MAAMs03y6Z18IZE"
      }
    ]
  },
  {
    "agentId": "merafambot",
    "operator": "MeraFam",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://merafam.com",
    "directoryUrl": "https://merafam.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "merafam.com"
    ],
    "category": "link_preview",
    "keys": []
  },
  {
    "agentId": "meridian_research",
    "operator": "Validacy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://meridian-bot.getvalidacy.com",
    "directoryUrl": "https://meridian-bot.getvalidacy.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "meridian-bot.getvalidacy.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Bhh09BvfjwFPxlG4ziTaNxIFupEG6uH3iJ3DHAdlV1o",
        "alg": "EdDSA",
        "jkt": "0e0-me0IxMs6OOKARDtiJTmakYf09L1VtEe-CrV-p74"
      }
    ]
  },
  {
    "agentId": "mermail_site_analyzer",
    "operator": "Nudgen LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mermail.app",
    "directoryUrl": "https://mermail.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mermail.app"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "q5ZrsWrzQFZAPyVdf0oAg1kupfNsMIPfUUDTCs48P9A",
        "alg": "EdDSA",
        "kid": "DR_rECAsez8Ce0dSKtxtBcAFPyKVgmObfnIGqzohqKI",
        "jkt": "DR_rECAsez8Ce0dSKtxtBcAFPyKVgmObfnIGqzohqKI"
      }
    ]
  },
  {
    "agentId": "meta_externaltest",
    "operator": "Meta",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.meta.com",
    "directoryUrl": "https://www.meta.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.meta.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vMEYr406dhzH8Tf8ClCCvt8D-MBTAkBHsnqz10iM5c0",
        "alg": "EdDSA",
        "kid": "2h6d-naMeNYCEY_tziKuRgyrXhviX1wPZnK3YvpkJpo",
        "jkt": "2h6d-naMeNYCEY_tziKuRgyrXhviX1wPZnK3YvpkJpo"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zyr8gublkmFR2NH1NrOb8YxX_37l-j-MpDAnJLvSAJY",
        "alg": "EdDSA",
        "kid": "co8Mqi_ams-_h9I-gXZ-NsG1BfSN34LTyIZaw9hUUGk",
        "jkt": "co8Mqi_ams-_h9I-gXZ-NsG1BfSN34LTyIZaw9hUUGk"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "9SsjIMTl9VZq1ENHSf2O6546RqxEND4aY3qaSrir1aw",
        "alg": "EdDSA",
        "kid": "PZZZiz0rLbE9RZJ1DyryOFQzzqVwf96kCcr44MMKP0M",
        "jkt": "PZZZiz0rLbE9RZJ1DyryOFQzzqVwf96kCcr44MMKP0M"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "tKt3iCHBs2ZlHWb2n-MKjXvfPyj7SkHSXM02IBIdNRc",
        "alg": "EdDSA",
        "kid": "6CdRjLYItMBcIR0Sn0QS97MEDoUm3Xmr7dV9DwEOU7E",
        "jkt": "6CdRjLYItMBcIR0Sn0QS97MEDoUm3Xmr7dV9DwEOU7E"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vZZN3dwDUvU8CGzrB_GVsstowD79eAYgLNM-Jof2Di0",
        "alg": "EdDSA",
        "kid": "Iy80tzAcbbb85lkjfKieYYwxAqinLDqDUBXjVMEnI_s",
        "jkt": "Iy80tzAcbbb85lkjfKieYYwxAqinLDqDUBXjVMEnI_s"
      }
    ]
  },
  {
    "agentId": "metawatch",
    "operator": "IPTC (International Press Telecommunications Council)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://iptc.org",
    "directoryUrl": "https://iptc.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "iptc.org"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yqhkZJ044HBKiC_-6ijBP4jQK2gyleIr0uzYvV-jkIM",
        "alg": "EdDSA",
        "jkt": "rtvhLrHEsgX7dk-Bj5Fb9Zzi2CjxEccPinja47gY6yk"
      }
    ]
  },
  {
    "agentId": "microsoft_playwright_cloud_browsers_australiaeast",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://71089c7a6b31.wbadirectory.playwright.microsoft.com",
    "directoryUrl": "https://71089c7a6b31.wbadirectory.playwright.microsoft.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "71089c7a6b31.wbadirectory.playwright.microsoft.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fgQgj4PQgfpttk9we599CFx5jHfjK_Fn3d73F1TPFHo",
        "alg": "EdDSA",
        "kid": "fGinGizBG6JkK-t7E93CCiDqoHuFMgJ8YaR8DiajlFI",
        "exp": 1801739520,
        "jkt": "fGinGizBG6JkK-t7E93CCiDqoHuFMgJ8YaR8DiajlFI"
      }
    ]
  },
  {
    "agentId": "microsoft_playwright_cloud_browsers_eastasia",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://f409238bd400.wbadirectory.playwright.microsoft.com",
    "directoryUrl": "https://f409238bd400.wbadirectory.playwright.microsoft.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "f409238bd400.wbadirectory.playwright.microsoft.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GVD1qoxPdyVYpp_xEepkA0GjUpTn3eYb9Qg9AbBIRPE",
        "alg": "EdDSA",
        "kid": "gdLfst7JUSRhj2nuhMhPLjI7A3f58cHrQGse5Ua7B1U",
        "exp": 1801739769,
        "jkt": "gdLfst7JUSRhj2nuhMhPLjI7A3f58cHrQGse5Ua7B1U"
      }
    ]
  },
  {
    "agentId": "microsoft_playwright_cloud_browsers_eastus",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://6df0c6a3636c.wbadirectory.playwright.microsoft.com",
    "directoryUrl": "https://6df0c6a3636c.wbadirectory.playwright.microsoft.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "6df0c6a3636c.wbadirectory.playwright.microsoft.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "MhuYz_8tTF0dESeTdQtwEY1FVbz0roV0_sLeVO7UPRs",
        "alg": "EdDSA",
        "kid": "NGkshNwxvNcfQr1KCypjDlTpOmk0c5ldiWA3sf4aHeQ",
        "exp": 1801739640,
        "jkt": "NGkshNwxvNcfQr1KCypjDlTpOmk0c5ldiWA3sf4aHeQ"
      }
    ]
  },
  {
    "agentId": "microsoft_playwright_cloud_browsers_japaneast",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://7214efff6e63.wbadirectory.playwright.microsoft.com",
    "directoryUrl": "https://7214efff6e63.wbadirectory.playwright.microsoft.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "7214efff6e63.wbadirectory.playwright.microsoft.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Q-nwMRHOBfOX_cIyydZemSuut24WxSBG1T_U4ygWmNs",
        "alg": "EdDSA",
        "kid": "Oo3rhvycZu-opA0c4i3aqnxuwUD_vFNSK0eFyTvXpxA",
        "exp": 1801739303,
        "jkt": "Oo3rhvycZu-opA0c4i3aqnxuwUD_vFNSK0eFyTvXpxA"
      }
    ]
  },
  {
    "agentId": "microsoft_playwright_cloud_browsers_switzerlandnorth",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://2184102e4b19.wbadirectory.playwright.microsoft.com",
    "directoryUrl": "https://2184102e4b19.wbadirectory.playwright.microsoft.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "2184102e4b19.wbadirectory.playwright.microsoft.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "AZQJt3FjlASuYaV-pFpZdXFhjl0_gtTQof3aRB085qc",
        "alg": "EdDSA",
        "kid": "fWtUZHxeRjEIK8CQZfmavNcIYc-1RiGfPMe3JHa0bqA",
        "exp": 1801739819,
        "jkt": "fWtUZHxeRjEIK8CQZfmavNcIYc-1RiGfPMe3JHa0bqA"
      }
    ]
  },
  {
    "agentId": "microsoft_playwright_cloud_browsers_westeurope",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://864a626e43a0.wbadirectory.playwright.microsoft.com",
    "directoryUrl": "https://864a626e43a0.wbadirectory.playwright.microsoft.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "864a626e43a0.wbadirectory.playwright.microsoft.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "m7MzyRT6t3YnZoEq8eesn7JEHERptYha6PTMpNVAEzw",
        "alg": "EdDSA",
        "kid": "4rpBqluVkHO7CsOpJL4Fxf6HgZytGyUjixT4vy4WU-4",
        "exp": 1801739593,
        "jkt": "4rpBqluVkHO7CsOpJL4Fxf6HgZytGyUjixT4vy4WU-4"
      }
    ]
  },
  {
    "agentId": "microsoft_playwright_cloud_browsers_westus3",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://0cf321ab701b.wbadirectory.playwright.microsoft.com",
    "directoryUrl": "https://0cf321ab701b.wbadirectory.playwright.microsoft.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "0cf321ab701b.wbadirectory.playwright.microsoft.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "cwW9QgCbxX2HcW5j5lny5BWR9tLdXTdb-mlJU9-NZCo",
        "alg": "EdDSA",
        "kid": "dX01fTy9QW9SUrhg4YN3ZPG5P3yCZaVsV1zCYUN0IUM",
        "exp": 1801739725,
        "jkt": "dX01fTy9QW9SUrhg4YN3ZPG5P3yCZaVsV1zCYUN0IUM"
      }
    ]
  },
  {
    "agentId": "middlenetwork_check",
    "operator": "Middle Enterprises Pty Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://check-bot.middle.network",
    "directoryUrl": "https://check-bot.middle.network/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "check-bot.middle.network"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Lft6FjseTvrHa7jeMcRKVPqbSrBTAyfrCbao1yxJGFE",
        "alg": "EdDSA",
        "kid": "5w4kXCOkTcJ6cNBj6PZX6BKerBj2E7HiAeHc7z8fYH0",
        "jkt": "5w4kXCOkTcJ6cNBj6PZX6BKerBj2E7HiAeHc7z8fYH0"
      }
    ]
  },
  {
    "agentId": "middlenetwork_user",
    "operator": "Middle Enterprises Pty Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://user-bot.middle.network",
    "directoryUrl": "https://user-bot.middle.network/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "user-bot.middle.network"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8015J2M7ybUtSu9zkfTouu1XDdD0FJNOGk6Vx3MCdnI",
        "alg": "EdDSA",
        "kid": "82B8yE4ec25CiqdDPUYxDkWpKm7KKMcrMpp-Ds3WCnM",
        "jkt": "82B8yE4ec25CiqdDPUYxDkWpKm7KKMcrMpp-Ds3WCnM"
      }
    ]
  },
  {
    "agentId": "mightymouse_agent",
    "operator": "MightyMouse",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.getmightymouse.com",
    "directoryUrl": "https://agent.getmightymouse.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.getmightymouse.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ckW2oV4tUJnA3ywXWR1pihFePomUc693FuErrdjmk9Y",
        "alg": "EdDSA",
        "jkt": "d3TSbmmsxknh3TyVWnt6xvQrKJbV10O6f_lGt7u1hj4"
      }
    ]
  },
  {
    "agentId": "miltenbot",
    "operator": "Milten",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://milten.io",
    "directoryUrl": "https://milten.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "milten.io"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "sHgP7QmZddFkH5O6kEEQA_MPaEgJdcnXZwGUfg6DHHw",
        "alg": "EdDSA",
        "jkt": "aeMaCaUPW8Zi4pR_I5mYjvDqnelGP4AApP6R-gQLTWY"
      }
    ]
  },
  {
    "agentId": "minipoucebot",
    "operator": "minipouce",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.minipouce.fr",
    "directoryUrl": "https://www.minipouce.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.minipouce.fr"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-xNhOQn3ejJBGrgGCb3ZPpQZFlz0hP9zaA73I4yj1B4",
        "alg": "EdDSA",
        "jkt": "UDv1w7iGI41jA2_iy5eJAboqZZ3dP03oCFVRC4ebnxk"
      }
    ]
  },
  {
    "agentId": "mnemoxbot",
    "operator": "Mnemox",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.mnemox.com",
    "directoryUrl": "https://api.mnemox.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.mnemox.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "G3Y0vi3tiRIYsY3hDF7mH63aI9AKjFSfuBqYMamnw98",
        "alg": "EdDSA",
        "jkt": "C2ExwibRen-8BO_TZu9woQLoWIS41L_UPypO1GtjUTU"
      }
    ]
  },
  {
    "agentId": "modus",
    "operator": "Cadentic",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.modus.computer",
    "directoryUrl": "https://agent.modus.computer/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.modus.computer"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zntCFti39u9QBy57tpF7jvyEVsT61LcXeKe6xgQIyaM",
        "alg": "EdDSA",
        "kid": "pW7HE6e07W2z7qVBIUevGJiu-RlS-TFPKQedSDnZj7E",
        "jkt": "pW7HE6e07W2z7qVBIUevGJiu-RlS-TFPKQedSDnZj7E"
      }
    ]
  },
  {
    "agentId": "momentumauditbot",
    "operator": "Tall Momentum Limited",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://momentum.tall.agency",
    "directoryUrl": "https://momentum.tall.agency/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "momentum.tall.agency"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pgo6RrZMpb0L3zCbCr8eEyc4QtTjVMrM39faLD1tVDs",
        "alg": "EdDSA",
        "jkt": "cVnZZDzMaNqhhUk7xzlP-L5iQDKiTZwSpGw4lCx6rwo"
      }
    ]
  },
  {
    "agentId": "moodtwist_research_bot",
    "operator": "Moodtwist",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://research.moodtwist.nl",
    "directoryUrl": "https://research.moodtwist.nl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "research.moodtwist.nl"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "auDzTjx4MMINOY9TMLsFzSH0Im2gXF9l8ywy-40cHN4",
        "alg": "EdDSA",
        "jkt": "XPWiki_-uuYedW5_DrKwyhZuDby9OFqYFiT-zxRgDVI"
      }
    ]
  },
  {
    "agentId": "morningscore_bot",
    "operator": "Morningscore",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://morningscore.io",
    "directoryUrl": "https://morningscore.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "morningscore.io"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "movesbot",
    "operator": "Moves Social Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://moves.social",
    "directoryUrl": "https://moves.social/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "moves.social"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EQ7JiQImX3knpWr-RzhIAaayBL7uVTFZVEnjtG-WOgA",
        "alg": "EdDSA",
        "jkt": "HIWN87TTxjbUVl3VOeIroPmdFPmVC-sfrMZJ7sIdJhU"
      }
    ]
  },
  {
    "agentId": "mrpennyworthshopper",
    "operator": "Zulven",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://shopper.mrpennyworth.com",
    "directoryUrl": "https://shopper.mrpennyworth.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "shopper.mrpennyworth.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "aWsJG1Mos9FTZ3Ajv0bF3hIoxWrhk-I_xIi3pD_xcWM",
        "alg": "EdDSA",
        "kid": "DOIQA6o-Cw6Ll5-i_EMMtcxNOY4W0tOKqiqelhrlSEE",
        "jkt": "DOIQA6o-Cw6Ll5-i_EMMtcxNOY4W0tOKqiqelhrlSEE"
      }
    ]
  },
  {
    "agentId": "mrscraper",
    "operator": "MrScraper",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mrscraper.com",
    "directoryUrl": "https://mrscraper.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mrscraper.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "HhyMz4kr8hZa_OvTZPrPaz8uTvDqCVAu3GcB6KWUiGQ",
        "alg": "EdDSA",
        "jkt": "cNu2OOVE8PF4ElfDwIFeKkUkFmA5bjpMltVJOkJrWY0"
      }
    ]
  },
  {
    "agentId": "muse",
    "operator": "Meta",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://muse.ai",
    "directoryUrl": "https://muse.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "muse.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "hjDCRKBv0c66upsJafvAwNBCAU7v6ht0PKCo13OSQu0",
        "alg": "EdDSA",
        "kid": "lY6gMMQSDCJr0sogJPKZiBjW7oy0wA7OEjYboFIcN4U",
        "jkt": "lY6gMMQSDCJr0sogJPKZiBjW7oy0wA7OEjYboFIcN4U"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "90qoc3QWZ29qp9UFIMRIfRW9_g9GZ1UuIa3c4hAH8Js",
        "alg": "EdDSA",
        "kid": "Y2E07SuRpO3N584OvGCKax2BcpSkOppoolCXwPGEG3Q",
        "jkt": "Y2E07SuRpO3N584OvGCKax2BcpSkOppoolCXwPGEG3Q"
      }
    ]
  },
  {
    "agentId": "my_pa_agent_bot",
    "operator": "My PA",
    "trustScope": "exact_uri",
    "canonicalAgentUri": "https://mypa.today/mypa-agent-directory.php",
    "directoryUrl": "https://mypa.today/mypa-agent-directory.php",
    "directoryHosts": [],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pcQDm590Iu_orx8Q6Cu1xrJh6HnXNmLKJyowprlXe8g",
        "alg": "EdDSA",
        "jkt": "lueKGk44NMKj7OroMf1GV70ecDEmMq2T_A_Xjl7vhOY"
      }
    ]
  },
  {
    "agentId": "mydomainrisk_scanner",
    "operator": "Huro Data Technologies Ltd.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.mydomainrisk.com",
    "directoryUrl": "https://api.mydomainrisk.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.mydomainrisk.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "TXpSle3N-xJ-cnV7jiwu0Hfits7qd9OIezg8PrZarpg",
        "alg": "EdDSA",
        "kid": "6MU5ImuycImE8MlKsrxi07vTqRUAT091-i5jGF40h64",
        "jkt": "6MU5ImuycImE8MlKsrxi07vTqRUAT091-i5jGF40h64"
      }
    ]
  },
  {
    "agentId": "mymediaboostbot",
    "operator": "Too Be Web Sàrl",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://robot.mymediaboost.com",
    "directoryUrl": "https://robot.mymediaboost.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "robot.mymediaboost.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "aS2JsoJVQaFgvpPL5Lxo3B4ApYR50n2qRzB5zvgwfuc",
        "alg": "EdDSA",
        "jkt": "j6vGCzA0p_DT9DidQpA5JMxzW3uhb75OGcwaifn_9y0"
      }
    ]
  },
  {
    "agentId": "myportabot",
    "operator": "MyPorta",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.myporta.ai",
    "directoryUrl": "https://www.myporta.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.myporta.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5LxPiAr4Hd_q6uuqAD-C8nU2hMyw2Ad_SwJPGucZs3c",
        "alg": "EdDSA",
        "jkt": "Oc3f1-OC-TQ07ZAiAn1SFg80nmiaxB9_lemBjknh0FU"
      }
    ]
  },
  {
    "agentId": "mysites_guru",
    "operator": "mySites.guru",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://manage.mysites.guru",
    "directoryUrl": "https://manage.mysites.guru/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "manage.mysites.guru"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Z87cWbTA3QxKaKUAXIAXRkm-uc7cL0uLqdEMSgPQ_O4",
        "alg": "EdDSA",
        "kid": "PetbnHRFHSGbLUOwohXvoGOqNry-ox7cKdq34htUz-A",
        "jkt": "PetbnHRFHSGbLUOwohXvoGOqNry-ox7cKdq34htUz-A"
      }
    ]
  },
  {
    "agentId": "narrativepublish",
    "operator": "Narrative",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.getnarrativeapp.com",
    "directoryUrl": "https://api.getnarrativeapp.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.getnarrativeapp.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "FAawf601HKf9onG0tX2nWRFVaihTRj3A0lRUL0P_5Dk",
        "alg": "EdDSA",
        "jkt": "VOhAnVo1huHbAyH5LlRiIr7SMiJ9HYyaFA1qIoZfHss"
      }
    ]
  },
  {
    "agentId": "nauticbot",
    "operator": "VeloceYachts",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://veloceyachts.es",
    "directoryUrl": "https://veloceyachts.es/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "veloceyachts.es"
    ],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "nava_labs_asp_dev",
    "operator": "Nava Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dev.labs-asp.navateam.com",
    "directoryUrl": "https://dev.labs-asp.navateam.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dev.labs-asp.navateam.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "agtde4IbRrr3qKVIUkhDz1daflkQ5Krqjf9tJwzxOWc",
        "alg": "EdDSA",
        "kid": "7YGvanRmbwiz8FqvVJd86wHWd_2lYI4aCUKdqCXuxEw",
        "jkt": "7YGvanRmbwiz8FqvVJd86wHWd_2lYI4aCUKdqCXuxEw"
      }
    ]
  },
  {
    "agentId": "nawaretbot",
    "operator": "Nawaret",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://nawaret.com",
    "directoryUrl": "https://nawaret.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "nawaret.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fnUtrV_8xOvnge9Xl5yf-nQfJOX6qb00KgcUdVmkW0g",
        "alg": "EdDSA",
        "jkt": "3HLliTp4AHiM_GkYENSx4YFt9eCL3yDTHNc4ICjXE_8"
      }
    ]
  },
  {
    "agentId": "nbt_bot",
    "operator": "MyStream Limited",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://nbt.bot",
    "directoryUrl": "https://nbt.bot/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "nbt.bot"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "e00TeFhqNClknmuhTXgJ6-NeJyvJmxs8k65umoCU8D4",
        "alg": "EdDSA",
        "jkt": "gB30yi4aVNKxcLgKkTgv8dOzv62i3eEDBTunyl7JGbI"
      }
    ]
  },
  {
    "agentId": "ndpsearchbot",
    "operator": "NDP Search",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ndpsearch.ca",
    "directoryUrl": "https://ndpsearch.ca/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ndpsearch.ca"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "nekuda_payment_executor",
    "operator": "Nekuda",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://nekuda-agent-registry.onrender.com",
    "directoryUrl": "https://nekuda-agent-registry.onrender.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "nekuda-agent-registry.onrender.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "3UB2SNEI19bw4YdiFfBUaWJ-Jsw3sgWW1wpeeaBflYk",
        "alg": "EdDSA",
        "kid": "AG_d4b2a665",
        "jkt": "1irj0_mz1bxNBjsbbH82oudkUHi082Z1L9igwJPcsGQ"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "J54G8lotg7S4uIaCATrFd3zXCHgX-6FgtsN06yC-4ag",
        "alg": "EdDSA",
        "kid": "AG_0e229c54",
        "jkt": "zEwr6MvKuHWUVg2eTnzNgjQA-EEeU4-avZj19B33rfs"
      }
    ]
  },
  {
    "agentId": "nekuda_webmcp_discovery_bot",
    "operator": "Nekuda",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.nekuda.ai",
    "directoryUrl": "https://bot.nekuda.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.nekuda.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1tSO7kv78pfVExpwn5V7bX_JH_vPGVFkQLrzQhFg5JM",
        "alg": "EdDSA",
        "jkt": "D8kZR6ECmD4px-jVtyYnptuzK7j4wSpmFhVJTUDLuCo"
      }
    ]
  },
  {
    "agentId": "neobuilt_site_checks",
    "operator": "Neobuilt",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.neo-built.com",
    "directoryUrl": "https://www.neo-built.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.neo-built.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-CVZHTbGEOuc_w3d3shQAX4yAQPTNd_EW1UfjL-MFic",
        "alg": "EdDSA",
        "jkt": "COp1XeOJKBsckxM8Wdtf-N6LFNuGofYOzFFpkcg4eqc"
      }
    ]
  },
  {
    "agentId": "newshuntbot",
    "operator": "NewsHunt",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://newshunt.io",
    "directoryUrl": "https://newshunt.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "newshunt.io"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zbH5-IpLo-MT00DRZYlYqmbH1XuVZEu6Of-qnIt3SDw",
        "alg": "EdDSA",
        "jkt": "56Q4aq3AI-9s7BuvXfZwlt2WZvo6dCpg98vbb0wZbWw"
      }
    ]
  },
  {
    "agentId": "newsscout",
    "operator": "Zyxware Technologies",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://newsscout.zygnet.ai",
    "directoryUrl": "https://newsscout.zygnet.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "newsscout.zygnet.ai"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gwQYnh3KxjD2Au2xuNnBE5UPIAchIUMgszaQFZLS2fk",
        "alg": "EdDSA",
        "kid": "nTbAfdseBycD_-9TlnVYQj5hzmu5x8BOtUcMi5s5g54",
        "jkt": "nTbAfdseBycD_-9TlnVYQj5hzmu5x8BOtUcMi5s5g54"
      }
    ]
  },
  {
    "agentId": "nexus_inclusion_bot",
    "operator": "Nexus Inclusion",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.nexusinclusion.com",
    "directoryUrl": "https://www.nexusinclusion.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.nexusinclusion.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fo9Omfy80DmCcT8W3bGY_I-zbFGqgMzdDjfbEakpWgw",
        "alg": "EdDSA",
        "kid": "2Xt9vk2ItphGsmIObv7HNUL6fptF1AiXeV49IPAA79I",
        "nbf": 1790157887171,
        "exp": 1821693887171,
        "jkt": "2Xt9vk2ItphGsmIObv7HNUL6fptF1AiXeV49IPAA79I"
      }
    ]
  },
  {
    "agentId": "neyebaktinbot",
    "operator": "neyebaktin.com",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://neyebaktin.com",
    "directoryUrl": "https://neyebaktin.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "neyebaktin.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1OBaQEtIe7J-2jct5SgzBIJXuMo7Gtxnvh-GyBUjZLY",
        "alg": "EdDSA",
        "jkt": "ZqKVQ2op4uzvM5FBWvqbqhisimBxXl6GswnYveDy3tw"
      }
    ]
  },
  {
    "agentId": "nightrobot",
    "operator": "Nightro",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://nightro.ai",
    "directoryUrl": "https://nightro.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "nightro.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "t8IIf8m5Zq9godl2J_TpsEkdA9Y3bMEA90x5CdM6Sgs",
        "alg": "EdDSA",
        "kid": "l4_E0mC7L-U-nRkj69P2bVoQadT8e1TIiEt6sm8Oj8o",
        "jkt": "l4_E0mC7L-U-nRkj69P2bVoQadT8e1TIiEt6sm8Oj8o"
      }
    ]
  },
  {
    "agentId": "nippanagent",
    "operator": "nippan.org",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://nippan.org",
    "directoryUrl": "https://nippan.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "nippan.org"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rEhNY5VoLgJmwOPUXX514neVF7Ek-KXdfd2EDHEwxtg",
        "alg": "EdDSA",
        "kid": "sYvuKcMPfqyGMzXj0cjFY3hWrE_Uw-bT2G6KHN6vdSg",
        "jkt": "sYvuKcMPfqyGMzXj0cjFY3hWrE_Uw-bT2G6KHN6vdSg"
      }
    ]
  },
  {
    "agentId": "noibu_accessibility_crawler",
    "operator": "Noibu",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://console.noibu.com",
    "directoryUrl": "https://console.noibu.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "console.noibu.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "v3e1jmIsxzxBY8S9cANm_6oVJnGdEOt9wF_PTz_K_JU",
        "alg": "EdDSA",
        "kid": "SlYZe_Ul2bPXl2Y1gfeclgoW9Vlk6UoTUDitcQ6r350",
        "jkt": "SlYZe_Ul2bPXl2Y1gfeclgoW9Vlk6UoTUDitcQ6r350"
      }
    ]
  },
  {
    "agentId": "noibu_agent",
    "operator": "Noibu",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.noibu.com",
    "directoryUrl": "https://agent.noibu.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.noibu.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "x9r4bYPYK-4DvZoXegOewNE1HwHVqPkA_dVwOVl1vXk",
        "alg": "EdDSA",
        "kid": "OgocyjsQpcSzL8_T31DzWzI0Bo8tSaCC69rwgzttD_g",
        "jkt": "OgocyjsQpcSzL8_T31DzWzI0Bo8tSaCC69rwgzttD_g"
      }
    ]
  },
  {
    "agentId": "noomzybot",
    "operator": "Noomzy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://noomzy.app",
    "directoryUrl": "https://noomzy.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "noomzy.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "81EocUQm27ZRMLV5OB0O9Qus9gddPbERIyWB7uL_Y0Q",
        "alg": "EdDSA",
        "jkt": "29qMzGab90IvI0qp7939PjdD8bO6NmYSS84_RiBQ0Sg"
      }
    ]
  },
  {
    "agentId": "nordaluxagenticcheck",
    "operator": "Nordalux",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://nordalux.de",
    "directoryUrl": "https://nordalux.de/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "nordalux.de"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "C6nkjScPRqsS4NBAmAAWPbPk-CtSUeg9bhYVs22shwg",
        "alg": "EdDSA",
        "kid": "KlBHolrB9F_k5actkRKwppxPzm9Qo6OuarDRUagpo_E",
        "jkt": "KlBHolrB9F_k5actkRKwppxPzm9Qo6OuarDRUagpo_E"
      }
    ]
  },
  {
    "agentId": "norgbot",
    "operator": "norg",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://content-craft-api.norg.ai",
    "directoryUrl": "https://content-craft-api.norg.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "content-craft-api.norg.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0nLEYOvVBzNwm0o7ccRvSAX2b8P1rZtPrawlQJ3aN9s",
        "alg": "EdDSA",
        "jkt": "8NjYrOt5dwVWbYG9D145ImvUwIHoTP3Futgq8ZqkZKs"
      }
    ]
  },
  {
    "agentId": "nostra",
    "operator": "Nostra",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bots.nostra.ai",
    "directoryUrl": "https://bots.nostra.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bots.nostra.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "aykwZiqR3comHvPxT6tTKbUONZWWVV6yi_Ne44YmwN8",
        "alg": "EdDSA",
        "kid": "ViczVYTmfNWjiB-MxOzXaEn9sX6B-F8rDGaJqS77bsw",
        "nbf": 1743465600000,
        "jkt": "ViczVYTmfNWjiB-MxOzXaEn9sX6B-F8rDGaJqS77bsw"
      }
    ]
  },
  {
    "agentId": "novellum_ai_crawl",
    "operator": "Novellum",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawl.corp.novellum.ai",
    "directoryUrl": "https://crawl.corp.novellum.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawl.corp.novellum.ai"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "nudge",
    "operator": "Nudge",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.shopwithnudge.com",
    "directoryUrl": "https://www.shopwithnudge.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.shopwithnudge.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "r_COaKfYhOnpU5ThBELDx5Qr9YAlaGKeO7aNagj7SKY",
        "alg": "EdDSA",
        "kid": "9ZtwmxfFD86BjUki7OSaNgqdvR8dFlhyLx5unYd4Zqc",
        "nbf": 1791936000000,
        "jkt": "9ZtwmxfFD86BjUki7OSaNgqdvR8dFlhyLx5unYd4Zqc"
      }
    ]
  },
  {
    "agentId": "nwly_bot",
    "operator": "Mohamed Radwan",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.nwly.site",
    "directoryUrl": "https://api.nwly.site/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.nwly.site"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pIlVc91WsQQMeEMh4DAORW3wUn_kkdZck-m7eqxXN6Q",
        "alg": "EdDSA",
        "kid": "v4ugBq9sCR4k6XfyG1IDcW2_3vukvX2HJYZyXHg46nA",
        "jkt": "v4ugBq9sCR4k6XfyG1IDcW2_3vukvX2HJYZyXHg46nA"
      }
    ]
  },
  {
    "agentId": "nwsppr",
    "operator": "nwsppr",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.nwsppr.ai",
    "directoryUrl": "https://www.nwsppr.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.nwsppr.ai"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "VpNETJ_I9p7VP8llUo8pZ66ncmA_HIeYwFLYxSdvX5g",
        "alg": "EdDSA",
        "kid": "SOavD6yXrHMfaQXKzcJSlzhWV2vHwCuEu_L1tTkpdDg",
        "jkt": "SOavD6yXrHMfaQXKzcJSlzhWV2vHwCuEu_L1tTkpdDg"
      }
    ]
  },
  {
    "agentId": "oav_io_inventory",
    "operator": "OneAuctionView LLC (OAV.io)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.oav.io",
    "directoryUrl": "https://crawler.oav.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.oav.io"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "aHIDWx7PhcranlD5FZBFVvgwnyt14XyL-J0Vdwsr06w",
        "alg": "EdDSA",
        "kid": "dJfNIAPy6FvcZWdYEftqxFsNoakdtKb19VjpAz2gTEk",
        "jkt": "dJfNIAPy6FvcZWdYEftqxFsNoakdtKb19VjpAz2gTEk"
      }
    ]
  },
  {
    "agentId": "oav_io_user",
    "operator": "OneAuctionView LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.oav.io",
    "directoryUrl": "https://app.oav.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.oav.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xso_1nxJa6zRlgswRU9c6yEzLJriSw5j2aNJlWf8LFE",
        "alg": "EdDSA",
        "kid": "2olrXiamyRYJpJeQdPBzdWdUdOy-_uW38ptMBN375t0",
        "jkt": "2olrXiamyRYJpJeQdPBzdWdUdOy-_uW38ptMBN375t0"
      }
    ]
  },
  {
    "agentId": "objektobot",
    "operator": "R & R Solutions OÜ",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.objekto.tech",
    "directoryUrl": "https://bot.objekto.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.objekto.tech"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-2uY-g5RL4-oFdmKAUvtOPr__WMJzwBW6EqHUlGpizc",
        "alg": "EdDSA",
        "kid": "Ch6C9D-m02bbkNlX0nxOYci6i44mTb7t1D3YWqlWlHE",
        "jkt": "Ch6C9D-m02bbkNlX0nxOYci6i44mTb7t1D3YWqlWlHE"
      }
    ]
  },
  {
    "agentId": "octensearchbot",
    "operator": "Octen",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.octen.ai",
    "directoryUrl": "https://crawler.octen.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.octen.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "v-4T8q70IWXRZpgDNMx4T6E4m-2NEsJ9C0km1YvDpfU",
        "alg": "EdDSA",
        "kid": "ysZrPy1GEauWGWKGEKMl1AGIQfbtIUpUBTqFAqHf2qg",
        "jkt": "ysZrPy1GEauWGWKGEKMl1AGIQfbtIUpUBTqFAqHf2qg"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "DDKRSLoodM_wpY3nc5ujvsukdh9Y8nuF0BfqsHJGS_M",
        "alg": "EdDSA",
        "kid": "AjwLTTlHogb4A-SM76Tc0YmQy5lrUsRXqjsgiaRTmWc",
        "jkt": "AjwLTTlHogb4A-SM76Tc0YmQy5lrUsRXqjsgiaRTmWc"
      }
    ]
  },
  {
    "agentId": "oddlybot",
    "operator": "oddly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://myoddly.com",
    "directoryUrl": "https://myoddly.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "myoddly.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0Nle48KFWBBvjnoyP4yaxhpeoPlXrXjdfGs1yVEqxmk",
        "alg": "EdDSA",
        "kid": "tbuwwnImleQotdaILsbA80gQVa4X_miVp9Z6eKxZzqg",
        "jkt": "tbuwwnImleQotdaILsbA80gQVa4X_miVp9Z6eKxZzqg"
      }
    ]
  },
  {
    "agentId": "odosano_bot",
    "operator": "Odosano",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://odosano.com",
    "directoryUrl": "https://odosano.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "odosano.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Nv_OW6FcoKobwK5fNfD8wjpd8Q_eCT5ZP0ANOujaNXs",
        "alg": "EdDSA",
        "jkt": "QoZ7lmXqExkSETdZKP7RCoJJct11FSnL_Lsk7nWJMCo"
      }
    ]
  },
  {
    "agentId": "oep_bandeau",
    "operator": "Nezumi",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://nezumi.fr",
    "directoryUrl": "https://nezumi.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "nezumi.fr"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "p60LCqE4MVa8w5wAYuUGhinaSm-HUY5FsmcwC3CoTZQ",
        "alg": "EdDSA",
        "jkt": "0Yna1KNssNrddKiy9E1dGTw_xaMw4UJuK547BZM977c"
      }
    ]
  },
  {
    "agentId": "ofertonatorbot",
    "operator": "Ofertonator",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ofertonator.com.br",
    "directoryUrl": "https://ofertonator.com.br/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ofertonator.com.br"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "okidokesbot",
    "operator": "Okidokes, Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.okidokes.com",
    "directoryUrl": "https://bot.okidokes.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.okidokes.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Z6AgI7YP4Eo7Xjs5MNc7mlNSJlmeOMuW-ui4YpGfSEQ",
        "alg": "EdDSA",
        "kid": "wG5FQQoaFlLoO9iHZkaMJ6ObKQ1ujG2PP0W9jHp7wQU",
        "jkt": "wG5FQQoaFlLoO9iHZkaMJ6ObKQ1ujG2PP0W9jHp7wQU"
      }
    ]
  },
  {
    "agentId": "olli",
    "operator": "olli",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.hiolli.com",
    "directoryUrl": "https://agent.hiolli.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.hiolli.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xDNgQCPmUSyyvaNdasR58ewpNQKWt3hoN44WfOWDKlc",
        "alg": "EdDSA",
        "kid": "dDTtZwPmiwEwgBSu45xiIZosv7y29SlG9sVIzfMxtqc",
        "jkt": "dDTtZwPmiwEwgBSu45xiIZosv7y29SlG9sVIzfMxtqc"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "L011waw7BqlqrU9osXrvI0Om6qgffuRdsF5lHLlvYQ0",
        "alg": "EdDSA",
        "kid": "6oX11-mP7qxZ9FyMmJmR_D4Bw3iKwWKbRiTh2K0kkz4",
        "jkt": "6oX11-mP7qxZ9FyMmJmR_D4Bw3iKwWKbRiTh2K0kkz4"
      }
    ]
  },
  {
    "agentId": "one_leil_es",
    "operator": "ONE C&L",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://oneleiloes.com.br",
    "directoryUrl": "https://oneleiloes.com.br/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "oneleiloes.com.br"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ZsWvJzZpgYsG2MNPlA-QbZL2xHqLqYLGFe9OIgN11gI",
        "alg": "EdDSA",
        "kid": "kjUn7MVDnUdK4cAfh4KgYZI6q7LecZc9x145AclfyHo",
        "jkt": "kjUn7MVDnUdK4cAfh4KgYZI6q7LecZc9x145AclfyHo"
      }
    ]
  },
  {
    "agentId": "onticabot_2",
    "operator": "Ontica Pty Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ontica.com.au",
    "directoryUrl": "https://ontica.com.au/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ontica.com.au"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "onvybebot",
    "operator": "OnVybe, Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://onvybe.com",
    "directoryUrl": "https://onvybe.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "onvybe.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "PSJ3X5xcdOysRi3KveAeqtp-U2uBROnJEyr7wZg9lKo",
        "alg": "EdDSA",
        "jkt": "BwhbARn1ebAOo4fCJzGWf0PfhSalfXpPNJtVayUdcXM"
      }
    ]
  },
  {
    "agentId": "openapps_mcp_probe",
    "operator": "OpenApps",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://theopenapps.com",
    "directoryUrl": "https://theopenapps.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "theopenapps.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "lBDY3qXGqNoe1CDpKxfNAReWoZiLn77LVwA6nQVDkj8",
        "alg": "EdDSA",
        "jkt": "dhPmDOx5-nnGj1LqfBPRBjSR1hYVMNaO9H-BDGWcfu4"
      }
    ]
  },
  {
    "agentId": "openlybot",
    "operator": "Openly Said",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.openlysaid.com",
    "directoryUrl": "https://www.openlysaid.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.openlysaid.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6u0XcAM4lHNsGfrM7UItWa91kKts3vhK_3ErU73B8G4",
        "alg": "EdDSA",
        "jkt": "6gTwCeAYDyj2qdXVW_I83rkjufwAhcHJX3TNM0lzYCI"
      }
    ]
  },
  {
    "agentId": "openuptime",
    "operator": "OpenUptime",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://openuptime.app",
    "directoryUrl": "https://openuptime.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "openuptime.app"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7HmFIpTBfHk0Kc4zzqa994zRpJSmtHMxs5aY9ho04Wk",
        "alg": "EdDSA",
        "jkt": "MpIr85MhS51Du--GX2-fQG5xSrxJcy0RUBOnkeOHSe4"
      }
    ]
  },
  {
    "agentId": "openwaf_browsers",
    "operator": "OpenWAF",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://browsers.openwaf.dev",
    "directoryUrl": "https://browsers.openwaf.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "browsers.openwaf.dev"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "CvLD99BmmK3rZJ6aCo36DedKNMSKWrlVDbdt4lds2gY",
        "alg": "EdDSA",
        "kid": "3Fv4pDBAod1k9Ru7dIA3ybaqELttB6XvGgaBod4pC0g",
        "jkt": "3Fv4pDBAod1k9Ru7dIA3ybaqELttB6XvGgaBod4pC0g"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vTOhUa4bajYHXsLYDfxRI9TJLw9E63JTrgBPD2q9S7E",
        "alg": "EdDSA",
        "kid": "4YV4rFyGy14D4LCZhxPxagoECvSNq1DJQcSEwSf64fg",
        "jkt": "4YV4rFyGy14D4LCZhxPxagoECvSNq1DJQcSEwSf64fg"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4HOnuszGj_Y0ro9Kq_pKZowbw7dk1mph0yU7JvE3l3E",
        "alg": "EdDSA",
        "kid": "YbDO4qSkgATkk-9XbYHmRnPVgtGLatkonNgAtDpXEm4",
        "jkt": "YbDO4qSkgATkk-9XbYHmRnPVgtGLatkonNgAtDpXEm4"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "_dtr0EAqmUhhw4WHYMWyi4YHLK1CtsvmHtNjTxbdICE",
        "alg": "EdDSA",
        "kid": "NxUuTaxz-G1hQuF_v0h6Jzox62UuKufeTeYToWrEmp0",
        "jkt": "NxUuTaxz-G1hQuF_v0h6Jzox62UuKufeTeYToWrEmp0"
      }
    ]
  },
  {
    "agentId": "operonresearch_feedreader",
    "operator": "Operon Research",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.operonresearch.com",
    "directoryUrl": "https://bot.operonresearch.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.operonresearch.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Pw3bfdjSay8WHxW-ms8pGgcau7tm_P1ijAUOOTLLUJU",
        "alg": "EdDSA",
        "jkt": "xyZ76eSZx5PLe2yHY9bP9GgJB_QxlDn_EeSg-LcLj6g"
      }
    ]
  },
  {
    "agentId": "optinstack_bot",
    "operator": "OptinStack",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://optinstack.com",
    "directoryUrl": "https://optinstack.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "optinstack.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "BI3aXbKATxXuCOP60OvAu2HOT4zoIxokAG1YZuwfSFk",
        "alg": "EdDSA",
        "jkt": "iHw7dsnzVFWWFdrPsbHFrWD78o_piYlNdEbwNzA4rKI"
      }
    ]
  },
  {
    "agentId": "optsensbot",
    "operator": "OPTSENS DOO",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://docs.optsens.com",
    "directoryUrl": "https://docs.optsens.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "docs.optsens.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "mxNCC4jwKYk8heivdRvTqb2lJpe8KYvh0YoKrgTTPn8",
        "alg": "EdDSA",
        "jkt": "yE2UwL3YKzIAEwDyTOMRkbims4CL5r9i9osKHMW_maU"
      }
    ]
  },
  {
    "agentId": "orature",
    "operator": "Freespoke",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://oratureaudio.com",
    "directoryUrl": "https://oratureaudio.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "oratureaudio.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "LiUAUztw4mRILarHnmDb8nFE1JYGPFHvI8UKU7GC97M",
        "alg": "EdDSA",
        "kid": "Ay-Pwo2hnPKhUX8R4aS6cYTJA8mRTKfuZZmdwnM-ECo",
        "jkt": "Ay-Pwo2hnPKhUX8R4aS6cYTJA8mRTKfuZZmdwnM-ECo"
      }
    ]
  },
  {
    "agentId": "organicos_crawler",
    "operator": "OrganicOS",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.organicos.online",
    "directoryUrl": "https://www.organicos.online/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.organicos.online"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nv66GRz7AFnS7RVOvyZch4x3b9QGR6KfFmZnPIgZzJI",
        "alg": "EdDSA",
        "jkt": "U8nu-5ShAoyvuZntvjLZV-BQ80ifGX36rtHF-KGu05c"
      }
    ]
  },
  {
    "agentId": "origami_agent",
    "operator": "Worldstate Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://origami.jiexu.uk",
    "directoryUrl": "https://origami.jiexu.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "origami.jiexu.uk"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zqqdD-Ji7_mI4ripRSIkY76ORjMTdp5ST9XMy-kooBo",
        "alg": "EdDSA",
        "kid": "CVEuwbr6VaxLhjqUuL2E-dqpFZWz4X63oI5v2CHponA",
        "jkt": "CVEuwbr6VaxLhjqUuL2E-dqpFZWz4X63oI5v2CHponA"
      }
    ]
  },
  {
    "agentId": "osanobot",
    "operator": "Osano, Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bots.osano.com",
    "directoryUrl": "https://bots.osano.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bots.osano.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wk50StH1Wy0yqxmxgIxJUBjSLQTHYWcZ8MAhOraINoQ",
        "alg": "EdDSA",
        "kid": "KwlYwttiKZLx03t37r3FQcZpf4eelDjn7QPfkW_Awa4",
        "jkt": "KwlYwttiKZLx03t37r3FQcZpf4eelDjn7QPfkW_Awa4"
      }
    ]
  },
  {
    "agentId": "osethbidreader",
    "operator": "Oseth",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://oseth.io",
    "directoryUrl": "https://oseth.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "oseth.io"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qDHu9OINKjbRqfJF1A7ppHdC3wMS_-1kh0X3s7dV9sg",
        "alg": "EdDSA",
        "kid": "k0G_oQCKoqcJrM-S-oC1i2MN-6QY_c0l3pSXlfmJfYY",
        "jkt": "k0G_oQCKoqcJrM-S-oC1i2MN-6QY_c0l3pSXlfmJfYY"
      }
    ]
  },
  {
    "agentId": "ostupilot",
    "operator": "Ostupilot",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ostupilot.ee",
    "directoryUrl": "https://ostupilot.ee/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ostupilot.ee"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "D7F82Udkd3JHd1raBcSVPcP_jMh0efqEKvKgruWK46g",
        "alg": "EdDSA",
        "jkt": "_rAVJhynHs6lvdx4OjNCOu67t4PRy6jcU5MXGbSccAU"
      }
    ]
  },
  {
    "agentId": "otalessbot",
    "operator": "OTAless",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://otaless.com",
    "directoryUrl": "https://otaless.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "otaless.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gBCNIxNuKWb3qz30nRnzNftX_1n83y7dR-zIit5qmE4",
        "alg": "EdDSA",
        "jkt": "YT53Vc3r_RSkFVs-qyoQUQiQyeYg5Izfu2Z7Bbjde_A"
      }
    ]
  },
  {
    "agentId": "ovkinosbot",
    "operator": "OV Kinos",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ovkinos.de",
    "directoryUrl": "https://ovkinos.de/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ovkinos.de"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "m9m-cMoI6-1Ppu5koLx1lCq2eK3-MyVgBII8edaV1MU",
        "alg": "EdDSA",
        "jkt": "ARBE5gzk8grc2fDxeW_4jYQMOoLomkLfB7Wy4Q4LgfQ"
      }
    ]
  },
  {
    "agentId": "pagecheck",
    "operator": "PageCheck",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pagecheck.dev",
    "directoryUrl": "https://pagecheck.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pagecheck.dev"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yl2eaVbr6hNsh44xzRe0Unay4RWX-aSdxx1aIHbeXCY",
        "alg": "EdDSA",
        "kid": "DkO5tH-Es9J5qH59P9X_45LNCD4GixbRKznWiErRxIU",
        "jkt": "DkO5tH-Es9J5qH59P9X_45LNCD4GixbRKznWiErRxIU"
      }
    ]
  },
  {
    "agentId": "paliturkabot",
    "operator": "Paliturka",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://paliturka.com.ua",
    "directoryUrl": "https://paliturka.com.ua/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "paliturka.com.ua"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rYOtNpHabDf5JYpcJFYEHmXCXPD7bRgEgtp-kK1k8xI",
        "alg": "EdDSA",
        "jkt": "bEDvLvEhh8YfDkruOs7IDiVQAO33Jwdzo-IINaSnbPQ"
      }
    ]
  },
  {
    "agentId": "panachebot",
    "operator": "Panache",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://withpanache.dev",
    "directoryUrl": "https://withpanache.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "withpanache.dev"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WUJwoQL-Kkee8kKnsG734jbTg9yBdmnhF8srBPY4www",
        "alg": "EdDSA",
        "kid": "OkCxNiGYQIhlKwFyqcDOmH9WsiiBZcsEVOiz9zqE1r4",
        "jkt": "OkCxNiGYQIhlKwFyqcDOmH9WsiiBZcsEVOiz9zqE1r4"
      }
    ]
  },
  {
    "agentId": "pantheon_purchase_agent",
    "operator": "Pantheon Intellect Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://meetpantheon.com",
    "directoryUrl": "https://meetpantheon.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "meetpantheon.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "F9giPYaBpgEICJg0hcmhX6nl0N2Hn_m2H4oDDk58L4E",
        "alg": "EdDSA",
        "kid": "lv5rYxYq1Vm8NMgL7gejlimIy1o0mSkJ9NbKgT9WQA4",
        "jkt": "lv5rYxYq1Vm8NMgL7gejlimIy1o0mSkJ9NbKgT9WQA4"
      }
    ]
  },
  {
    "agentId": "papersuitorbot",
    "operator": "Direct Support / Website Managed",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://papersuitor.com",
    "directoryUrl": "https://papersuitor.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "papersuitor.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "04x5vVBdCTMBlboQ-FGpl2JM1lKZmhApEPQdpqSlSHs",
        "alg": "EdDSA",
        "jkt": "kQtgISObAytJY25Zlh0prJ9lEqoA1aNrx2Gg_OhQjMs"
      }
    ]
  },
  {
    "agentId": "parkonautbot",
    "operator": "Parkonaut",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://parkonaut.app",
    "directoryUrl": "https://parkonaut.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "parkonaut.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uPRpaDfAPzyg4YCvPbbSmeTO5G8ygV3JNxa1gIQPqbk",
        "alg": "EdDSA",
        "jkt": "S3kW48ZRbOBmIWcssKnDBsOvjcZAvqABFzJD0L5MzZo"
      }
    ]
  },
  {
    "agentId": "partbot",
    "operator": "Blueperry Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bpws.co.uk",
    "directoryUrl": "https://bpws.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bpws.co.uk"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qdTzyXHdBe_3F8xEj2MwRzdhjCGMDx00zCIfo8jjtB0",
        "alg": "EdDSA",
        "jkt": "Zl7y_ZcZaaj19e965CruUyCNi9_1rFNnRnwOl5-7VZM"
      }
    ]
  },
  {
    "agentId": "particlenewsbot",
    "operator": "Unknown",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.minalabs.io",
    "directoryUrl": "https://api.minalabs.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.minalabs.io"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nK5VW7IlVRULit3otzI9-TdUyWc4i-t7anHqGPHxth4",
        "alg": "EdDSA",
        "jkt": "7CIbiq8pU8f1TRfylS9JutU1BRKiQKN2LrfV3qSjlKw"
      }
    ]
  },
  {
    "agentId": "partnerallybot",
    "operator": "PartnerAlly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.partnerally.com",
    "directoryUrl": "https://crawler.partnerally.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.partnerally.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Du0sHCpmwQFofNAM9phSr7RUfqH3nWy_pvjFNSwAaHU",
        "alg": "EdDSA",
        "jkt": "owDp3KBQ1pArBx6ld8R__sTr5FBq6A_zC1p925JVpQc"
      }
    ]
  },
  {
    "agentId": "patcherly_agent",
    "operator": "Patcherly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.patcherly.com",
    "directoryUrl": "https://api.patcherly.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.patcherly.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "bxabkY2I8njOVHVZVlmJbW2rrNVEiSGvc-EUGtCUv7Q",
        "alg": "EdDSA",
        "kid": "qxNmbAIx92jRB_hTdFi-4OSRzt6GfPRLHVZlYVsNGcU",
        "jkt": "qxNmbAIx92jRB_hTdFi-4OSRzt6GfPRLHVZlYVsNGcU"
      }
    ]
  },
  {
    "agentId": "payhawk_invoice_fetching_bot",
    "operator": "Payhawk",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://external-bot.payhawk.com",
    "directoryUrl": "https://external-bot.payhawk.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "external-bot.payhawk.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "g4c8YWuqZ53YHx_NpDyaTAEumfN4KvpR4AHBp88pVLI",
        "alg": "EdDSA",
        "kid": "kB3PTzPKNP0DIEkjhP0hGYT7YrwHHzCC9e5fEu07G70",
        "jkt": "kB3PTzPKNP0DIEkjhP0hGYT7YrwHHzCC9e5fEu07G70"
      }
    ]
  },
  {
    "agentId": "paymemerchantbot",
    "operator": "PayMe",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.payme.io",
    "directoryUrl": "https://bot.payme.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.payme.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "HkdKjfcPCXGXWm8FZXGPrmtz4A95Hk2TiJyU1h8STKA",
        "alg": "EdDSA",
        "kid": "VvTfCkzNgab3Q9ZF4M4Pk21NiyyrIQwYTV544xMMXlA",
        "jkt": "VvTfCkzNgab3Q9ZF4M4Pk21NiyyrIQwYTV544xMMXlA"
      }
    ]
  },
  {
    "agentId": "paypal_verified_bot",
    "operator": "PayPal",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agentic-crawler-directory.guidedcrawler.workers.dev",
    "directoryUrl": "https://agentic-crawler-directory.guidedcrawler.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agentic-crawler-directory.guidedcrawler.workers.dev"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "abXh3KpfZxX9Hug9v6oBip-SrAsJebmkKs4l8kBrhGk",
        "alg": "EdDSA",
        "kid": "W2c9HgDKyNxpYVEyULpbSAGdbSs051xaZaFpG4cZ0dM",
        "jkt": "W2c9HgDKyNxpYVEyULpbSAGdbSs051xaZaFpG4cZ0dM"
      }
    ]
  },
  {
    "agentId": "payroll_bot",
    "operator": "ADP",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://payroll-bot.adp.com",
    "directoryUrl": "https://payroll-bot.adp.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "payroll-bot.adp.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "IKzM8LpuWu3YFRAHCK5WvihZSgQTqZ2V9vN9SaLQOzM",
        "alg": "EdDSA",
        "jkt": "4jPx6cqpG3eTvPB570IHzChHthSfYzHIo75XANkyLrU"
      }
    ]
  },
  {
    "agentId": "pb_integra_es",
    "operator": "Alegra Mundi Pty Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pbintegracoes.com",
    "directoryUrl": "https://pbintegracoes.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pbintegracoes.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4kn5hcRqdxoeSpNG6bJ9-0LihpGoCfQ_N0w51qtKuMQ",
        "alg": "EdDSA",
        "jkt": "OGtK2h-lVHIAbjpEIsIYWXuTsD7fY7jefO6wK-QJ7fE"
      }
    ]
  },
  {
    "agentId": "peated",
    "operator": "Peated",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://peated.com",
    "directoryUrl": "https://peated.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "peated.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "npqn-m_Bc5IfxkQfujx-Im4u83ftr5CSqLY46_m3CRU",
        "alg": "EdDSA",
        "jkt": "ehGLmuAofu_9CFUpFwbcoPZJYtSSJ7vWbYEjVAULUk4"
      }
    ]
  },
  {
    "agentId": "pegasuskya",
    "operator": "Pegasus Source LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pegasuskya.ai",
    "directoryUrl": "https://pegasuskya.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pegasuskya.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uz22vcYfZ5or5jsPvmzpbjqj-4Isk5TJmdqoq5yIhGI",
        "alg": "EdDSA",
        "jkt": "HrgkvOxxwGdo8r292xBmWmA2AbAI7fuDnC1OJgYdm7g"
      }
    ]
  },
  {
    "agentId": "perceivablebot",
    "operator": "Perceivable",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://perceivable.co.uk",
    "directoryUrl": "https://perceivable.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "perceivable.co.uk"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pXpBIYbdGwqQyDsaA6-KYjpqRdJu5HE_a3HuiDy-5EU",
        "alg": "EdDSA",
        "jkt": "hTi8DQPyTkjfDUV1LTA2GLNzOazuOl2cG0_kt663lbE"
      }
    ]
  },
  {
    "agentId": "percival",
    "operator": "RegAlytics",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.percival.regalytics.ai",
    "directoryUrl": "https://app.percival.regalytics.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.percival.regalytics.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "upECvOG9ZLxq2EQzF-Ofe5K6hUMkxib8BIovnG1_MyM",
        "alg": "EdDSA",
        "kid": "PHkZBjYK9GBfFs_FomW_weoZw5mAwmz2XkJU1Ftf6VY",
        "jkt": "PHkZBjYK9GBfFs_FomW_weoZw5mAwmz2XkJU1Ftf6VY"
      }
    ]
  },
  {
    "agentId": "perfbeebot",
    "operator": "PerfBee",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://perfbee.com",
    "directoryUrl": "https://perfbee.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "perfbee.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Jg8WULmDh1Lt-wL5tYNtoLeu6maqQH0Zmt4Sp33RCJQ",
        "alg": "EdDSA",
        "jkt": "zS4cGW-dZW0VA8L2OYcejPQcy7KvKN0euVtEFwJ9Oco"
      }
    ]
  },
  {
    "agentId": "peristylebot",
    "operator": "Peristyle",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://peristyle.io",
    "directoryUrl": "https://peristyle.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "peristyle.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "CSmTZvAPftg6wleKZDoTvPztBh3k4Pl1UoEqN7nhnYs",
        "alg": "EdDSA",
        "kid": "I3PEMKVpaXdtSQaeBrtPNql3HhZg25C4sF_QXeYQkIg",
        "jkt": "I3PEMKVpaXdtSQaeBrtPNql3HhZg25C4sF_QXeYQkIg"
      }
    ]
  },
  {
    "agentId": "permitspros_agent",
    "operator": "PermitsPros Comm Inc",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://portal.permitspros.com",
    "directoryUrl": "https://portal.permitspros.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "portal.permitspros.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-X47SVAivvlqDxAhWkC8lo3EGllqrTGFsua6S75OgqE",
        "alg": "EdDSA",
        "kid": "2FH13rF7w9WFRBFuZSMeDrVRgJQDLlfTO6Bcu491lOE",
        "nbf": 1792535538,
        "exp": 1855607538,
        "jkt": "2FH13rF7w9WFRBFuZSMeDrVRgJQDLlfTO6Bcu491lOE"
      }
    ]
  },
  {
    "agentId": "peruzebot",
    "operator": "Peruze",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://peruze.co",
    "directoryUrl": "https://peruze.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "peruze.co"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "OPwFFWbwS8Cp_1O9GdVfVCUzZwMCH64OLB7KzLzpjtc",
        "alg": "EdDSA",
        "jkt": "AFSOgAVsshvk4-55JEHt36PiCWpHqRoRAoASFahEGVs"
      }
    ]
  },
  {
    "agentId": "pfindbot",
    "operator": "pfind.pro",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pfind.pro",
    "directoryUrl": "https://pfind.pro/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pfind.pro"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4CDLUC3-li9e-uwd_H5Sbwr_NArxFu49RhbxDZIu3mY",
        "alg": "EdDSA",
        "jkt": "4VMTb914U0WlD_lLkoEeu7raSIOddSZFymRGzKjoFkA"
      }
    ]
  },
  {
    "agentId": "phare_uptime",
    "operator": "Phare",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://phare.io",
    "directoryUrl": "https://phare.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "phare.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1-bbHlEYqY5s-Hwsc7k5LgNcpTfj_lc5u9MNWEBuBVs",
        "alg": "EdDSA",
        "jkt": "X_BnBdq4HBVMZCzRgmbN8t1NxXkonSj8NDt3aOhW_d0"
      }
    ]
  },
  {
    "agentId": "phynitebot",
    "operator": "Phynite Solutions, LLC.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://phyniteanalytics.com",
    "directoryUrl": "https://phyniteanalytics.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "phyniteanalytics.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "BOd-aoT2CLTYz6nNcdMuxIeYorfOYcW-2_gW5mOkM6Y",
        "alg": "EdDSA",
        "kid": "p45vGTFq6cwkH51raXu-GqgLuZwYhNDcYMucbevJkuQ",
        "jkt": "p45vGTFq6cwkH51raXu-GqgLuZwYhNDcYMucbevJkuQ"
      }
    ]
  },
  {
    "agentId": "phynitemonitor",
    "operator": "Phynite Solutions, LLC.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.maintenance.phynitesolutions.com",
    "directoryUrl": "https://api.maintenance.phynitesolutions.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.maintenance.phynitesolutions.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "MPeCU8H7a6Rf1M15eOVJ6oBK8FdETjaOOzsit6Vk5ZA",
        "alg": "EdDSA",
        "kid": "CjMCaFYwZM2F94LKSAyotYwNu9WH3k3TadBIUM_w5LQ",
        "jkt": "CjMCaFYwZM2F94LKSAyotYwNu9WH3k3TadBIUM_w5LQ"
      }
    ]
  },
  {
    "agentId": "pickaudioradar",
    "operator": "PickAudio",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://radar.pickaudioshop.com",
    "directoryUrl": "https://radar.pickaudioshop.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "radar.pickaudioshop.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "YiG--xabPpLMMaKhHoHo334-zmzwnV4s-YW727cFnYc",
        "alg": "EdDSA",
        "jkt": "v79C3dU56ykhZYnrMsiEuPE8vlU6iUuvYR19zf3hxzM"
      }
    ]
  },
  {
    "agentId": "pingaroobot",
    "operator": "Pingaroo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pingaroo.dev",
    "directoryUrl": "https://pingaroo.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pingaroo.dev"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "irFitPZP0w_uHyMDgxdIBaaAIxbvASb_f4gLD49Bmms",
        "alg": "EdDSA",
        "kid": "ctumzU0uB0R6OwBmxKqI3zZdwURsttAj4GirY8kg5o8",
        "jkt": "ctumzU0uB0R6OwBmxKqI3zZdwURsttAj4GirY8kg5o8"
      }
    ]
  },
  {
    "agentId": "pingwise",
    "operator": "Netlayer",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pingwise.com",
    "directoryUrl": "https://pingwise.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pingwise.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yUjhTyL7CbM-QzD2MVrnNd9Tnz7I9eyljrUPqkkxxL4",
        "alg": "EdDSA",
        "kid": "AuUb7irUP7rOYVKe3a9iLui7pZbycWzdcI8Dt7m_elQ",
        "jkt": "AuUb7irUP7rOYVKe3a9iLui7pZbycWzdcI8Dt7m_elQ"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GkDzJ2U4TK1evdWcY6Ktos2LWs-mslEQru1DMJACK58",
        "alg": "EdDSA",
        "kid": "oL-uehO-dwcqDCcYMYKSPoDghElY011KOY_2ZAoNKqA",
        "jkt": "oL-uehO-dwcqDCcYMYKSPoDghElY011KOY_2ZAoNKqA"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "24YbyHjamo06BjePDV7juBsw1F3LO43Q-5zFPenNbng",
        "alg": "EdDSA",
        "kid": "FV5RQ_OfC7VfR_0tDKdVV8iV7pb7Tfy_j1dLoR8xZsY",
        "jkt": "FV5RQ_OfC7VfR_0tDKdVV8iV7pb7Tfy_j1dLoR8xZsY"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vIxpSVnlehqx8ik8dAymk8u0mg9RggCr70ZDMelUFj0",
        "alg": "EdDSA",
        "kid": "5HaF6l8cSaE4kb0NxX4F_3ilRjwqa8btXfs1iHvQpks",
        "jkt": "5HaF6l8cSaE4kb0NxX4F_3ilRjwqa8btXfs1iHvQpks"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8b1rPbCWNmnAk_UIizIN0XYMcyRBFejca1EMpklQeCk",
        "alg": "EdDSA",
        "kid": "aordrTwtHUhdlFWQ0B7eZBBkoSHGt35BDoSGfc6cdsU",
        "jkt": "aordrTwtHUhdlFWQ0B7eZBBkoSHGt35BDoSGfc6cdsU"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "bQ6ZlXwrh_oUheRXqUrE7z61wIp7QlIzH-26D89HZa8",
        "alg": "EdDSA",
        "kid": "-AJRRX4QiOd357rAjVSzSfWis0CGWljArwXOaBPMm3w",
        "jkt": "-AJRRX4QiOd357rAjVSzSfWis0CGWljArwXOaBPMm3w"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "AjuaLyzn9_Z8F_efkn74z_lOwevkUqP4Pm4jM6DT5_k",
        "alg": "EdDSA",
        "kid": "QgODllvYqp4M-ZNH2S-XrFWiqfjk2VV9MD263_v_B3Q",
        "jkt": "QgODllvYqp4M-ZNH2S-XrFWiqfjk2VV9MD263_v_B3Q"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "jEfhgpmoG0-XSMpSldlEB7LLwzyOi0v7HK3ssz3KQao",
        "alg": "EdDSA",
        "kid": "8Dk9FRtLntb6Fr6yDGPb2sQwaIT6xCsMXNFdcOHXUrE",
        "jkt": "8Dk9FRtLntb6Fr6yDGPb2sQwaIT6xCsMXNFdcOHXUrE"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "i0RoTrBc63WTqvOjIV0q4Sh49sNrivUda8HvayoqbDk",
        "alg": "EdDSA",
        "kid": "4_BIUnkyx1wzSGUodXhVrDMllZQQsubQITepBnL-iNM",
        "jkt": "4_BIUnkyx1wzSGUodXhVrDMllZQQsubQITepBnL-iNM"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "9kQf6Kh5PvXg8VKyIrMDgC1W4UJJOUX-CO2bQFG426A",
        "alg": "EdDSA",
        "kid": "KuEtg8fRvghzN_7gtjoBeanonKxPv-8avZrM7XrEX_Y",
        "jkt": "KuEtg8fRvghzN_7gtjoBeanonKxPv-8avZrM7XrEX_Y"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2S1kV00YBBsN9L0M5PRk3OaeEMqHQSoEOLfLOsMgE3Y",
        "alg": "EdDSA",
        "kid": "bOWMogRYvkSAkWO85xmkHbu5nM6Kl2xf4uQhwDG8Ftk",
        "jkt": "bOWMogRYvkSAkWO85xmkHbu5nM6Kl2xf4uQhwDG8Ftk"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rxQV0LePzV8mpYwXTsXyTztKMWFSD0jaeYd2AC1cSy0",
        "alg": "EdDSA",
        "kid": "ieoXHlEFMXXoV7J3hsAKpvGAHTlUt7bbFwt6uH6QjGs",
        "jkt": "ieoXHlEFMXXoV7J3hsAKpvGAHTlUt7bbFwt6uH6QjGs"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "k_Cu29v9zQU2YF8qZlrazxZ6ro41h85adywnF671zPw",
        "alg": "EdDSA",
        "kid": "ikA9B6RvlCzzBbpMZ-P3ZUfJNmCQKbPt6UFrnaHhs6E",
        "jkt": "ikA9B6RvlCzzBbpMZ-P3ZUfJNmCQKbPt6UFrnaHhs6E"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "x20dOAa7lruxy63Mc4HDwt3eeaaFo72F8rojAHMlC_A",
        "alg": "EdDSA",
        "kid": "5mShuDcA3w6pXZdriAn80sGjRBmhYis2_MpVpeZrBTE",
        "jkt": "5mShuDcA3w6pXZdriAn80sGjRBmhYis2_MpVpeZrBTE"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GDmGd1t2WcOXnHscZgSitK_gDNkYVjlkW0-FPMgUCPc",
        "alg": "EdDSA",
        "kid": "R1OpFcQHputoW8IH6Hx40PBUyFmkQlAWB9ZFtzPSK5Y",
        "jkt": "R1OpFcQHputoW8IH6Hx40PBUyFmkQlAWB9ZFtzPSK5Y"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8Yd_ul1lSZsfKgshhY2awUydOoIk1NBf-u63RIAJ1Tg",
        "alg": "EdDSA",
        "kid": "p8LUF-_Va10YCUU21kdiTr9BSiD0oLp6HVqkXEq2XGk",
        "jkt": "p8LUF-_Va10YCUU21kdiTr9BSiD0oLp6HVqkXEq2XGk"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "geLdJWMmIzZiLI_HdrMTEGz_xEdR2oTuRjdhiYThuYg",
        "alg": "EdDSA",
        "kid": "tsuDGoM3Cnbjq2D-PLTDnKjMoIg_pHDVDm9fcE2_7ME",
        "jkt": "tsuDGoM3Cnbjq2D-PLTDnKjMoIg_pHDVDm9fcE2_7ME"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qDDa-qcKcQTq0LpFrEPsdXuNOViUc1YdGKQNrcvKev0",
        "alg": "EdDSA",
        "kid": "-eqeXdg0XuEOag1WwoQ6c3gARHLtoxlUNidRaxFa1lY",
        "jkt": "-eqeXdg0XuEOag1WwoQ6c3gARHLtoxlUNidRaxFa1lY"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "mpSPzkgE6po7Betx8EnFLTc-ouiuddtB1ZzgNdOYlSA",
        "alg": "EdDSA",
        "kid": "IwGYM7LoPPbgJqKR7r0yG247MzWZeqTnl4NOFyo13Xc",
        "jkt": "IwGYM7LoPPbgJqKR7r0yG247MzWZeqTnl4NOFyo13Xc"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wtzio61WbTDmihmJiFVAo7xjAbBF-Ff19Kkk-qaLKY8",
        "alg": "EdDSA",
        "kid": "Fl0flFjqi_MVzTI7XAmzV3D14uiJAbZFBjC5EY1JInk",
        "jkt": "Fl0flFjqi_MVzTI7XAmzV3D14uiJAbZFBjC5EY1JInk"
      }
    ]
  },
  {
    "agentId": "pinlabrador",
    "operator": "Pinlab UK",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.pinlab.uk",
    "directoryUrl": "https://app.pinlab.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.pinlab.uk"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8c5Ex4WNsIWUVvDjsimLK4y8neN-kqYkn4i_Go4LsKU",
        "alg": "EdDSA",
        "jkt": "UVtU0IyKjiKJL4Pj4H9FXnBb0Fm3mPKXSttt8TusgQo"
      }
    ]
  },
  {
    "agentId": "pintroai",
    "operator": "PintroAI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pintroai.com",
    "directoryUrl": "https://pintroai.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pintroai.com"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "pitulkbot",
    "operator": "Raffles Online Platforms",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pitu.lk",
    "directoryUrl": "https://pitu.lk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pitu.lk"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RsCxSGB9eezE39vcjMHYIC2iopWoX4IwnF98TVXfAoY",
        "alg": "EdDSA",
        "jkt": "9pljL_Z5Kc821lM-fcrQpu1__bQq6f2VdBeHML9fm8o"
      }
    ]
  },
  {
    "agentId": "placedatumbot",
    "operator": "PlaceDatum",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://placedatum.com",
    "directoryUrl": "https://placedatum.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "placedatum.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "placer_ai_crawler",
    "operator": "Placer.ai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bots.placer.ai",
    "directoryUrl": "https://bots.placer.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bots.placer.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xItmnWNgIEHKUcAZsAuVuDz_H9RBeafcBhasxdCQkmY",
        "alg": "EdDSA",
        "jkt": "ZDAQ7DBnc0YITzJ_5KcPqUZC7J-ynA6TNeHwEkiLVxQ"
      }
    ]
  },
  {
    "agentId": "plantherbrowser",
    "operator": "Planacea Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://planther.co.uk",
    "directoryUrl": "https://planther.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "planther.co.uk"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "platebreaker",
    "operator": "Platebreaker",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.platebreaker.com",
    "directoryUrl": "https://www.platebreaker.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.platebreaker.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "D1jj5DaZ29vpld4T8oCKaeC_Xescfk0WfNBG0JFz1Y0",
        "alg": "EdDSA",
        "kid": "platebreaker-bot-v1",
        "jkt": "aOg99pxQep17RiX1ODkLI6neEffZUOylN5u2xRPgTrA"
      }
    ]
  },
  {
    "agentId": "playpatrol",
    "operator": "CreateIT",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cf.playpatrol.app",
    "directoryUrl": "https://cf.playpatrol.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cf.playpatrol.app"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "piIMOajDjbF-wSPqz10NY7gYREL-JlIBMIyuSpmwTH8",
        "alg": "EdDSA",
        "jkt": "hZ_gtb1K_e4ovrpwDcZqbBqGAE1YfLtjikrUd3uuxZs"
      }
    ]
  },
  {
    "agentId": "pleskenbot",
    "operator": "Plesken",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://plesken.com",
    "directoryUrl": "https://plesken.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "plesken.com"
    ],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "polyperchonfeedreader",
    "operator": "Polyperchon LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://polyperchon.com",
    "directoryUrl": "https://polyperchon.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "polyperchon.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QdjPdGOnI7Y0IQ6NPtoTXVwziFYIw6ZriNz4RWQxELQ",
        "alg": "EdDSA",
        "jkt": "72ARskNBWxI_OjOCQEuQEld8nxm4237tYoCajN2U3VM"
      }
    ]
  },
  {
    "agentId": "pontybot",
    "operator": "Ponty Technology AB",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ponty-system.se",
    "directoryUrl": "https://ponty-system.se/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ponty-system.se"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zWmt3bVsZv-rYaXY9dKu8R0dK-jbHJC7gIcvW6b7Cw8",
        "alg": "EdDSA",
        "kid": "vFNDO591SrDio3ppXy0XHEcUw3Il1huQH8tfuZH0Yt4",
        "jkt": "vFNDO591SrDio3ppXy0XHEcUw3Il1huQH8tfuZH0Yt4"
      }
    ]
  },
  {
    "agentId": "preciumbot",
    "operator": "Precium",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://precium.es",
    "directoryUrl": "https://precium.es/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "precium.es"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GZM7Hfm-oYChIG4IKiPARxg7WkMAmbSwRKU-GcoD15Y",
        "alg": "EdDSA",
        "jkt": "qZilmFgUzamvqq5WluQk16dHHJuz5vMd2HJs699DxHw"
      }
    ]
  },
  {
    "agentId": "preferlybot",
    "operator": "Preferly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.preferly.ai",
    "directoryUrl": "https://www.preferly.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.preferly.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oStySLpxEhSBVfcGizPPf-8Toa8P0FLRmwV4rW48W4M",
        "alg": "EdDSA",
        "jkt": "YYXH_dP9u0BPC5WtEQAUKdFUA323bWKN56ofrm5Wsds"
      }
    ]
  },
  {
    "agentId": "premiercodebot",
    "operator": "Premier Code",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://premiercodeinc.com",
    "directoryUrl": "https://premiercodeinc.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "premiercodeinc.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Sg4LYXEB7m7vVzTIouHJ-igncNSdZWMBRBl8dMoITxA",
        "alg": "EdDSA",
        "kid": "ZEBeEraorNzbS0uNQBlBfmzzNpxB2ceBp6jP-8bDv9M",
        "nbf": 0,
        "jkt": "ZEBeEraorNzbS0uNQBlBfmzzNpxB2ceBp6jP-8bDv9M"
      }
    ]
  },
  {
    "agentId": "pretalertbot",
    "operator": "PretAlert.ro",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pretalert.ro",
    "directoryUrl": "https://pretalert.ro/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pretalert.ro"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gkyrxHWSDLObI8mkB6vSM5_RGrPOyKZttXI6XmM_ZRo",
        "alg": "EdDSA",
        "kid": "UfTtSl6jxBJ4cFNEpTiUP04AvKAeerlRvr55nx75X14",
        "jkt": "UfTtSl6jxBJ4cFNEpTiUP04AvKAeerlRvr55nx75X14"
      }
    ]
  },
  {
    "agentId": "pricey",
    "operator": "Wilico",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://web-bot-auth-keys.wilico-ppc-bot.workers.dev",
    "directoryUrl": "https://web-bot-auth-keys.wilico-ppc-bot.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "web-bot-auth-keys.wilico-ppc-bot.workers.dev"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "primafontebot",
    "operator": "OBSIDIAAN TECH S.L",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://primafonte.org",
    "directoryUrl": "https://primafonte.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "primafonte.org"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Jdacz-Gwx2J7kiHzoLqYs4aZklu9tu8qCo7fqt12sGA",
        "alg": "EdDSA",
        "jkt": "ATvxaTrRSmTtsKxbW_IIoOgn5T1wwEP0HnYIz9OJQHM"
      }
    ]
  },
  {
    "agentId": "prninjabot",
    "operator": "PR Ninja",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.prninja.ai",
    "directoryUrl": "https://www.prninja.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.prninja.ai"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xmD9qX5H603RXLrA6R4Ku8kfK7ctuyewYuor6oIxAIc",
        "alg": "EdDSA",
        "jkt": "tnE806VyIPYFqtQjQ1QJ8SmKGXoWU0EnPtgmYgjdkhk"
      }
    ]
  },
  {
    "agentId": "probie_navigator",
    "operator": "Probie",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://probie.dev",
    "directoryUrl": "https://probie.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "probie.dev"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0DgqVdAGegA5atbqMnwjd6fsrtD15J4w_SXZT2rHVAQ",
        "alg": "EdDSA",
        "kid": "51SLf-89-ALIHNs-leh41Z-bJKxklps4hu4OZEs-kWI",
        "jkt": "51SLf-89-ALIHNs-leh41Z-bJKxklps4hu4OZEs-kWI"
      }
    ]
  },
  {
    "agentId": "projectleadsverified",
    "operator": "Project Leads",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://projectleads.com.au",
    "directoryUrl": "https://projectleads.com.au/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "projectleads.com.au"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "IaiEvESPG2kLiEiX6hJ88on7VsZ5QUcH7QhWtfEAN2w",
        "alg": "EdDSA",
        "jkt": "aOFKFZSwhBzQL3QKGKKeD_z7ybLc2XRoMOCRy9tcnVM"
      }
    ]
  },
  {
    "agentId": "protagorasbot",
    "operator": "Protagoras",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.protagoras.news",
    "directoryUrl": "https://www.protagoras.news/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.protagoras.news"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "DaoR9Ck3AWQknDnyXz7mbUp-yFMIMIP4GdrPbdz3b8k",
        "alg": "EdDSA",
        "kid": "uXPCfHG5P_8JCix_CogN6MdxkFSyLxRdUdIMcc5aCSc",
        "jkt": "uXPCfHG5P_8JCix_CogN6MdxkFSyLxRdUdIMcc5aCSc"
      }
    ]
  },
  {
    "agentId": "proudsitecheck",
    "operator": "ProudSite",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://proudsiteseo.co.uk",
    "directoryUrl": "https://proudsiteseo.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "proudsiteseo.co.uk"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ahoA7YZl2dcJNDXNP1c3jV_oJlUcNq8H26R71Ffi3VI",
        "alg": "EdDSA",
        "jkt": "iV938EyKIPJxpzjvis9cAdhty3g7KPKRJUlxLLenQrs"
      }
    ]
  },
  {
    "agentId": "ptoda_researchbot",
    "operator": "Digital Dominator",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ptoda.org",
    "directoryUrl": "https://ptoda.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ptoda.org"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0tNDSpbe23A0pa1ERWU3hPfvYkIeWrRpuDFNAFopPys",
        "alg": "EdDSA",
        "jkt": "2xZUyPIBEfYIZxiNJjyRz0KDxronvgavv7EFRXEO6eM"
      }
    ]
  },
  {
    "agentId": "pubatlasbot",
    "operator": "PubAtlas",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.pubatlas.tours",
    "directoryUrl": "https://crawler.pubatlas.tours/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.pubatlas.tours"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Z3NOOaotKyg6RO9gMtDEDbH9OP24zkaRTPIXZr5xbQg",
        "alg": "EdDSA",
        "jkt": "zu167Nxvp-44tVsF0qaVfpAbstH6XYC_y_1nUipGtIQ"
      }
    ]
  },
  {
    "agentId": "pujcsiklasikubot",
    "operator": "pujcsiklasiku.cz",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pujcsiklasiku.cz",
    "directoryUrl": "https://pujcsiklasiku.cz/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pujcsiklasiku.cz"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Fr1UibEB1M8Mh0_e7p5layGUPs4uGwU1mt5NiC2ar3c",
        "alg": "EdDSA",
        "jkt": "zsrpg6CrptnQQc3Xkd4gbmZ1qzYXPDUAZWhBpUBkseM"
      }
    ]
  },
  {
    "agentId": "pullsybrandbot",
    "operator": "Pullsy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.getpullsy.com",
    "directoryUrl": "https://api.getpullsy.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.getpullsy.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "v5xndQo2kmICx2fKZaiGwUA5g1c2UWCy7kmX6rycETo",
        "alg": "EdDSA",
        "jkt": "R-kd6zxHhxBw4VyI84Blvvum6Tx1an9O4v-BvCbYU2I"
      }
    ]
  },
  {
    "agentId": "pulso360_agent",
    "operator": "Pulso360",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agente.pulso360clouds.com",
    "directoryUrl": "https://agente.pulso360clouds.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agente.pulso360clouds.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dcABfv8wStQ4faIveCctOKC_FoXdzKgh2qg4t3_QTvw",
        "alg": "EdDSA",
        "jkt": "6pi8YHP4Y_0KxXpzgmIkoVqsW1A2OO5JZpOXaKQkyG0"
      }
    ]
  },
  {
    "agentId": "purecar_flight_data_collector",
    "operator": "Pure Car Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://purecar.co.uk",
    "directoryUrl": "https://purecar.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "purecar.co.uk"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "pureconsentbot",
    "operator": "PureConsent",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://pureconsent.com",
    "directoryUrl": "https://pureconsent.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "pureconsent.com"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "pww_bot",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://49abb0a1-2fd5-5743-b714-70fc16f7ab14.cf89eaffac81.wbadirectory.playwright-int.io",
    "directoryUrl": "https://49abb0a1-2fd5-5743-b714-70fc16f7ab14.cf89eaffac81.wbadirectory.playwright-int.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "49abb0a1-2fd5-5743-b714-70fc16f7ab14.cf89eaffac81.wbadirectory.playwright-int.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8LJIyVgIYeklCank7ZTeKvErrHLiUK_II7irEF2nRs8",
        "alg": "EdDSA",
        "kid": "GN9K3HHlDP41ojBUMcoUS4cwrjcZ8KqjcDtwtGuiUfM",
        "jkt": "GN9K3HHlDP41ojBUMcoUS4cwrjcZ8KqjcDtwtGuiUfM"
      }
    ]
  },
  {
    "agentId": "pww_bot_platform_canary",
    "operator": "Microsoft",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cf89eaffac81.wbadirectory.playwright-int.io",
    "directoryUrl": "https://cf89eaffac81.wbadirectory.playwright-int.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cf89eaffac81.wbadirectory.playwright-int.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4BunV-x03nHHl_syXOokmILFhRZ1rYe6AAaqxz2CMbE",
        "alg": "EdDSA",
        "kid": "c1TOihhi0GSuqPhZgLfO3bn70-EMCET24m-_TrHqrCU",
        "exp": 1801630146,
        "jkt": "c1TOihhi0GSuqPhZgLfO3bn70-EMCET24m-_TrHqrCU"
      }
    ]
  },
  {
    "agentId": "pxke_algorand_news",
    "operator": "Self",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://algorand.pxke.me",
    "directoryUrl": "https://algorand.pxke.me/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "algorand.pxke.me"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wvGuBqsxmMW-WIbYDVmPUPAfSEkdSCmJ_7VO9l_QmCo",
        "alg": "EdDSA",
        "jkt": "r4kZae2c_iF2Btp3Z3Xqu96joQbh7fTtou_ds9n8lYU"
      }
    ]
  },
  {
    "agentId": "qatechbot",
    "operator": "QA.tech",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.bugduck.tech",
    "directoryUrl": "https://app.bugduck.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.bugduck.tech"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RhaT1G8kvpd7uUUUqX3IhE_gvd67i8TNwDxJSOW3Cdk",
        "alg": "EdDSA",
        "jkt": "alEo7xFZ0TJBxXKeBIHc7z08yGUrCGWQM_5OtPkiaF8"
      }
    ]
  },
  {
    "agentId": "quartr_crawler",
    "operator": "Quartr",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.prod.quartr.cloud",
    "directoryUrl": "https://crawler.prod.quartr.cloud/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.prod.quartr.cloud"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "quicklyhiredbot",
    "operator": "QuicklyHired",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://quicklyhired.ayuu.tech",
    "directoryUrl": "https://quicklyhired.ayuu.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "quicklyhired.ayuu.tech"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EXwhAztH98wymPsuXoSS1goLsXe09tN88gs__4chnKY",
        "alg": "EdDSA",
        "jkt": "JfEcjFvwzqW9u_Z_q7hhfTpCgVuSd0nqwh0p1AkHsbQ"
      }
    ]
  },
  {
    "agentId": "qwicebot",
    "operator": "QWICE SAS",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://qwice.com",
    "directoryUrl": "https://qwice.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "qwice.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "y1ZQ8usBuo5flO7xTArNLe_708jiMtbKQRmNvn_JrAg",
        "alg": "EdDSA",
        "kid": "vrrh4WM5VA-EEEZVLT44cVwNI_tBeOOPpfgJPHIQIK4",
        "jkt": "vrrh4WM5VA-EEEZVLT44cVwNI_tBeOOPpfgJPHIQIK4"
      }
    ]
  },
  {
    "agentId": "radar_just",
    "operator": "Radar Just",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://radarjust.ro",
    "directoryUrl": "https://radarjust.ro/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "radarjust.ro"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "L265wNxDveIRIp8z986f6kgHGPd1gpw1h4gpWSWcPP0",
        "alg": "EdDSA",
        "kid": "Wwk-IMHIOOW8flmuJ9IlAecYnwVQ2WXy-LnshicllH4",
        "jkt": "Wwk-IMHIOOW8flmuJ9IlAecYnwVQ2WXy-LnshicllH4"
      }
    ]
  },
  {
    "agentId": "rainworx_webhook_relay",
    "operator": "RainWorx",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://sage.rainsat.com",
    "directoryUrl": "https://sage.rainsat.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "sage.rainsat.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "F6aU7EIkZFAgQzbI33DAbN_IfCXYCJYvnY8s6uc6KcQ",
        "alg": "EdDSA",
        "jkt": "nNc_bSJH-w0E2yjYZLN7-075GMeER6TVv1CBfkXnW5w"
      }
    ]
  },
  {
    "agentId": "rallyfoundevents",
    "operator": "Zach Asbury (Rally)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://letsrallytonight.com",
    "directoryUrl": "https://letsrallytonight.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "letsrallytonight.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "rampifybot",
    "operator": "Rampify",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.rampify.dev",
    "directoryUrl": "https://www.rampify.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.rampify.dev"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "tQ-vGyTlYgKvZcPPh_nN2pP8zWnLw0ek4KHKz-bKa9c",
        "alg": "EdDSA",
        "jkt": "f4YgQwhSUbNtht7nx3KBhfdEVhOZjz95j60z0VTYfGA"
      }
    ]
  },
  {
    "agentId": "rankauthoritybot",
    "operator": "RankAuthority",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://backend.rankauthority.com",
    "directoryUrl": "https://backend.rankauthority.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "backend.rankauthority.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "UI39SDYLjC8wXgC7N54Ek-PGQtzr23RyAh7aNXZxAKA",
        "alg": "EdDSA",
        "kid": "HsyUaI30pB9UUoo08BS_NpHPOiOsR7CXEdqTowlcQlY",
        "jkt": "HsyUaI30pB9UUoo08BS_NpHPOiOsR7CXEdqTowlcQlY"
      }
    ]
  },
  {
    "agentId": "rankdebugbot",
    "operator": "RankDebug",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.rankdebug.com",
    "directoryUrl": "https://api.rankdebug.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.rankdebug.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GwgpdMpkgtFVIz7I928WK4olYQA2GJblp_kNcGcT_k0",
        "alg": "EdDSA",
        "jkt": "nEB4xQ5ivXs47M6c7uwFWMkxTFVb3sxhUWf60VPcZpk"
      }
    ]
  },
  {
    "agentId": "rankfield_user",
    "operator": "Rankfield",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://rankfield.dev",
    "directoryUrl": "https://rankfield.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "rankfield.dev"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2qo6XNvI55_yn_tutsZe4bMJiKdETXKBUwTCAcUyU9o",
        "alg": "EdDSA",
        "kid": "6wiTJsnxzC5O9Od_dw0Qz2XHEDcTJE5lIU5yyS-zthc",
        "jkt": "6wiTJsnxzC5O9Od_dw0Qz2XHEDcTJE5lIU5yyS-zthc"
      }
    ]
  },
  {
    "agentId": "rankifybot",
    "operator": "Rankify LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.gorankify.com",
    "directoryUrl": "https://www.gorankify.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.gorankify.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8WA-VV_3iywiEgyF5klUImDpZPXZSpPOKQi-cCoxUyA",
        "alg": "EdDSA",
        "jkt": "hNY6CiXUHqc9HrY1n3ZRiSqeaqHOmKG22RrxRP2KKdo"
      }
    ]
  },
  {
    "agentId": "raptive_megacrawler",
    "operator": "Raptive",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://megacrawler-bot-auth.production.raptive.com",
    "directoryUrl": "https://megacrawler-bot-auth.production.raptive.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "megacrawler-bot-auth.production.raptive.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qx6-JewcZw-vd1PqsXmaQjUUTQA3l3CqO6QjWA8q7y4",
        "alg": "EdDSA",
        "jkt": "wYrU8n3fjYCU9dzlMOA8VPeK00HmtcHmx2qWBkrI9Q4"
      }
    ]
  },
  {
    "agentId": "raptive_site_inspector",
    "operator": "Raptive",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot-auth.production.raptive.com",
    "directoryUrl": "https://bot-auth.production.raptive.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot-auth.production.raptive.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "MNua6Eu5iLNBIO4tLk32D8HIWIxBgKNXapuyA6m65j4",
        "alg": "EdDSA",
        "jkt": "v-WyNPk8ZpEgKoVGz43R18t88b-XrqotGT5hRxInBNo"
      }
    ]
  },
  {
    "agentId": "ratingcoffeebot",
    "operator": "Rating Coffee",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ratingcoffee.com",
    "directoryUrl": "https://ratingcoffee.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ratingcoffee.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1Q0YriBwOZUCDZiwatt-WvgSpj196cIxk8MO6eS_Ct4",
        "alg": "EdDSA",
        "kid": "tg0-iB1f_Ad9qCJUvVDxNIPVZg8lp7ikSOwDcrF_USg",
        "jkt": "tg0-iB1f_Ad9qCJUvVDxNIPVZg8lp7ikSOwDcrF_USg"
      }
    ]
  },
  {
    "agentId": "ratingsreference",
    "operator": "HeyTC LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ratingsreference.com",
    "directoryUrl": "https://ratingsreference.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ratingsreference.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "P_Aiu4o4Jy6ieo6_B7m0aUGDca22JKCFs_Ved7Oo_yM",
        "alg": "EdDSA",
        "kid": "P96EhDlsOEZhZb9nh0zbYIg1m8-xeN_y2xvpv3LCvIQ",
        "jkt": "P96EhDlsOEZhZb9nh0zbYIg1m8-xeN_y2xvpv3LCvIQ"
      }
    ]
  },
  {
    "agentId": "raveetobot",
    "operator": "Raveeto",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://raveeto.com",
    "directoryUrl": "https://raveeto.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "raveeto.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "L3XaZfUZB-hBkOaCH0QH_ApmwT8YrQW4BryiMQGa2Hg",
        "alg": "EdDSA",
        "jkt": "zcgiZHKlfYyFvIsp17m5UFW6ZXY8XRH6W44EdkQNd6M"
      }
    ]
  },
  {
    "agentId": "rcjaz_inventory_synchronization_bot",
    "operator": "RCJAZ",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.rcjaz.com",
    "directoryUrl": "https://www.rcjaz.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.rcjaz.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uhnvluxHWmVO5uYqMXsrBqB5-TqVGENs7QnZcvI2PUA",
        "alg": "EdDSA",
        "jkt": "sV0r5B1iU9URpjsdyhGdLCt78pdCdDtoUBNiyKXCAmk"
      }
    ]
  },
  {
    "agentId": "real_schools_policy_advisor_bot",
    "operator": "Real Schools",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://holding.partner-portal.realschools.com.au",
    "directoryUrl": "https://holding.partner-portal.realschools.com.au/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "holding.partner-portal.realschools.com.au"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "recalcobot",
    "operator": "Commute",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.recalco.ai",
    "directoryUrl": "https://app.recalco.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.recalco.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "23pv76ldhOuh1kEqXBchUnE6A4LSa1YwWS5-sTi6tyE",
        "alg": "EdDSA",
        "jkt": "eKfDhxjODqBJeypfBrQ4KCleANubj1T-jcJ5hAdCLyg"
      }
    ]
  },
  {
    "agentId": "recordslabsingestion",
    "operator": "Records Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://recordslabs.ai",
    "directoryUrl": "https://recordslabs.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "recordslabs.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0iimCdicbkFu1ipz53prfl3nvcLrv7TvufA37CUd5_Y",
        "alg": "EdDSA",
        "jkt": "EbG-LGhetlzwj74nOKyA-BaM7-xch9_kZYZxUyDeF6I"
      }
    ]
  },
  {
    "agentId": "redactus_proxy_service",
    "operator": "Redactus",
    "trustScope": "exact_uri",
    "canonicalAgentUri": "https://bot.redactus.co.uk/proxy/.well-known/http-message-signatures-directory",
    "directoryUrl": "https://bot.redactus.co.uk/proxy/.well-known/http-message-signatures-directory",
    "directoryHosts": [],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "redactus_web_classifier",
    "operator": "Redactus",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.redactus.co.uk",
    "directoryUrl": "https://bot.redactus.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.redactus.co.uk"
    ],
    "category": "ai_agent",
    "keys": []
  },
  {
    "agentId": "reddotdealsbot",
    "operator": "Red Dot Cosmetics",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://reddotcosmetics.co.za",
    "directoryUrl": "https://reddotcosmetics.co.za/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "reddotcosmetics.co.za"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "jpQ1kVUv9u07It9NsmcsLAV1jo6AQkiaOR891l_AzXg",
        "alg": "EdDSA",
        "jkt": "Was-JlQuHe5l4rmUAGSkUDIXn24IUIpct9w4cs9KRGM"
      }
    ]
  },
  {
    "agentId": "redirect_pizza_destination_monitor",
    "operator": "Enflow B.V.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://redirect.pizza",
    "directoryUrl": "https://redirect.pizza/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "redirect.pizza"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "refreshlyaudit",
    "operator": "Refreshly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://refreshly.tech",
    "directoryUrl": "https://refreshly.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "refreshly.tech"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "56AHS1tNSoFXrtnq5RHbOu2n3M-yQ8ZSmfAcxvCznsE",
        "alg": "EdDSA",
        "jkt": "4ivXpIxBx-xohsQZjzrdtUqdAg0JCNZ89ctPAld1Rv0"
      }
    ]
  },
  {
    "agentId": "reglensscraper",
    "operator": "applicable.ai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.getapplicable.ai",
    "directoryUrl": "https://app.getapplicable.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.getapplicable.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "FBMKCF21SCVh6epSKgEOoqkhzCC5GoC2E0kGse0U8yU",
        "alg": "EdDSA",
        "jkt": "9Pk6i_IOmln1MrYZ-N8-zN_TXMj-BHleaeDTa9-IR6I"
      }
    ]
  },
  {
    "agentId": "relacehorizon",
    "operator": "Relace",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.withrelace.com",
    "directoryUrl": "https://app.withrelace.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.withrelace.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kSLOf-qn_IwlepaQITl-YxtyOkSwHtY5oGrEmVO9AII",
        "alg": "EdDSA",
        "jkt": "DpeqFt07pQCQJWdex7tSD0MqqqOcr1Z9ReagN390pww"
      }
    ]
  },
  {
    "agentId": "releases",
    "operator": "Build Internet",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://releases.sh",
    "directoryUrl": "https://releases.sh/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "releases.sh"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "T3xQIUh8YDXrRIpcuv7JwTssiG2SmZm88xefZ9p73PA",
        "alg": "EdDSA",
        "kid": "xm9vX_JGaIyVnz-jiWYFQlgy9UiafzNQLGzxYYI6wO4",
        "jkt": "xm9vX_JGaIyVnz-jiWYFQlgy9UiafzNQLGzxYYI6wO4"
      }
    ]
  },
  {
    "agentId": "relevabot",
    "operator": "Releva.ai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://releva.ai",
    "directoryUrl": "https://releva.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "releva.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0MELwqMtJSikF1K7FyBmDOM8QmwRg0uPsMPeTPG-cM0",
        "alg": "EdDSA",
        "jkt": "eQR8to1dzxg0fYpsedkS4g_99ulYzokZ8eo7yC6ZjfE"
      }
    ]
  },
  {
    "agentId": "relvatobot",
    "operator": "Relvato",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.relvato.com",
    "directoryUrl": "https://www.relvato.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.relvato.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-N-t5pktcDph7cXOPKTJyyC0FeY4PtSoRpXtr09bqRM",
        "alg": "EdDSA",
        "jkt": "-EV0nMSsKi_EPw3EO4Eq_oVhhU-5Nv5E5vfZBeR7YU8"
      }
    ]
  },
  {
    "agentId": "remi",
    "operator": "Recharge",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.hiremi.co",
    "directoryUrl": "https://api.hiremi.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.hiremi.co"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Vnmij6coARPNMpimkTjP_iEwVmVcC8oreAqKUaYuawE",
        "alg": "EdDSA",
        "jkt": "rj7JJ9SHIdDtv9KoYDaMOzIA2sE_n9j9t2Vj_aMtC7I"
      }
    ]
  },
  {
    "agentId": "remode",
    "operator": "Remode",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.remode.app",
    "directoryUrl": "https://api.remode.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.remode.app"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4ZpUzXeQJH20eFJsDc5AWmNTSjTKl-vEvCJzwoJvrWA",
        "alg": "EdDSA",
        "jkt": "hK6Q1SvTxAqd4CI-fKD6Lg3cGQDPH7l_cAxymW3R_Ag"
      }
    ]
  },
  {
    "agentId": "renopal",
    "operator": "RenoPal",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://renopal.be",
    "directoryUrl": "https://renopal.be/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "renopal.be"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "54voav0C7wmsqYzBf-_YigBcH8Q1V67jjDdzK4C_6KU",
        "alg": "EdDSA",
        "kid": "cs0o8zjtY1XqJ1JUNzfmJZovt_DWb30HZrvl22eATlk",
        "jkt": "cs0o8zjtY1XqJ1JUNzfmJZovt_DWb30HZrvl22eATlk"
      }
    ]
  },
  {
    "agentId": "repryntt_agent",
    "operator": "ai158z",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://repryntt.com",
    "directoryUrl": "https://repryntt.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "repryntt.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "m-ieXvrLxsCgTFvYLXCer9mj4_EVUbtrc02W98n-1PM",
        "alg": "EdDSA",
        "jkt": "Ktl2TsEV83JHXDNa0_3YDXAvi_Ve63Q72KAxyNB4VYE"
      }
    ]
  },
  {
    "agentId": "retikle",
    "operator": "Retikle",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.retikle.co.uk",
    "directoryUrl": "https://api.retikle.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.retikle.co.uk"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "hR-MaeEdyWC5fzMQX0CkDAurhHB8ZrQBpNe1jzhiryI",
        "alg": "EdDSA",
        "kid": "tH4e46At0eYMYj516EUwtKiMkQw4wmd2tFUO3b4dkww",
        "jkt": "tH4e46At0eYMYj516EUwtKiMkQw4wmd2tFUO3b4dkww"
      }
    ]
  },
  {
    "agentId": "rewearbot",
    "operator": "Rewear",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://rewear.fit",
    "directoryUrl": "https://rewear.fit/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "rewear.fit"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vdCOCzsw_E_fMo-fzQhZV9X5ijdfzntj2vjrvDeS6KU",
        "alg": "EdDSA",
        "kid": "qJExmFgRFHxXcVe_bO0YaWx4-igYtoFpj-dP5yjJNvs",
        "jkt": "qJExmFgRFHxXcVe_bO0YaWx4-igYtoFpj-dP5yjJNvs"
      }
    ]
  },
  {
    "agentId": "riggle",
    "operator": "Riggle",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cast.riggleapi.com",
    "directoryUrl": "https://cast.riggleapi.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cast.riggleapi.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8PkKUtuVKMvZgShDQhyNK3iBqVmnyKdYiQ0wg11esUo",
        "alg": "EdDSA",
        "kid": "7lb5m1kko27fhLAobAk_n81sECwp9Wnmth-3cqIkKsk",
        "jkt": "7lb5m1kko27fhLAobAk_n81sECwp9Wnmth-3cqIkKsk"
      }
    ]
  },
  {
    "agentId": "rightblogger",
    "operator": "RightBlogger",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://rightblogger.com",
    "directoryUrl": "https://rightblogger.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "rightblogger.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Zbl4LaPgKXMc4UaFIPId0sQ5IMYVHz8w1OXnryRU27M",
        "alg": "EdDSA",
        "jkt": "bqtAiPGokej8bTFUFsqYPkyOWsbT3Ztto5D02L4h9MA"
      }
    ]
  },
  {
    "agentId": "rigsoukbot",
    "operator": "Syspeek SARLAU",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://rigsouk.syspeek.ma",
    "directoryUrl": "https://rigsouk.syspeek.ma/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "rigsouk.syspeek.ma"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oAuvdmrthIzSSz1xy92tid2uRhXTEKNFF6XqJeqBUpM",
        "alg": "EdDSA",
        "jkt": "NER7YaZrEp2Hfwljc2maKnrucfTKHnBUr0A08_9WT4s"
      }
    ]
  },
  {
    "agentId": "riverbot",
    "operator": "River AI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://river.ai",
    "directoryUrl": "https://river.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "river.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "UGZ0GaqIziEOz4taOkvgT6P4P_ZI_md8KR420J_Y6HU",
        "alg": "EdDSA",
        "kid": "pWuM_zskP4S6UuG3D5vyaawuhZjxIV1sZS6WgfOtP6k",
        "jkt": "pWuM_zskP4S6UuG3D5vyaawuhZjxIV1sZS6WgfOtP6k"
      }
    ]
  },
  {
    "agentId": "robinbot",
    "operator": "Robin Education",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.robin.education",
    "directoryUrl": "https://www.robin.education/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.robin.education"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Nji4fTWeDnMVnXEh1PKvJuGOaskAJjY_C9PMb_-qye4",
        "alg": "EdDSA",
        "kid": "FI25ktxtFyctHEA44Kg3R4i5XijfPsmK7d4rRmTtdt8",
        "nbf": 1758585600000,
        "jkt": "FI25ktxtFyctHEA44Kg3R4i5XijfPsmK7d4rRmTtdt8"
      }
    ]
  },
  {
    "agentId": "roji",
    "operator": "ROJI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://roji.ai",
    "directoryUrl": "https://roji.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "roji.ai"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "YON6QhQoLxL4Lzg98Dw0eaha1mGGM7FimQm6GX4CY9k",
        "alg": "EdDSA",
        "kid": "jfg_yEkfvnel44gc1Ud2geo1h7TaYB6EB6ykLOlUQvM",
        "jkt": "jfg_yEkfvnel44gc1Ud2geo1h7TaYB6EB6ykLOlUQvM"
      }
    ]
  },
  {
    "agentId": "roktcrawl",
    "operator": "Rokt",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawl.rokt.com",
    "directoryUrl": "https://crawl.rokt.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawl.rokt.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "f5DIjPTdaz1um_Kmnp5O_jDpPOdR3iUYTU_TZgY5VkA",
        "alg": "EdDSA",
        "kid": "ndu4Z3FdQ_ujxyl5xJAnNT56iOOCyd8wUoRxn3uc58A",
        "jkt": "ndu4Z3FdQ_ujxyl5xJAnNT56iOOCyd8wUoRxn3uc58A"
      }
    ]
  },
  {
    "agentId": "rollccbot",
    "operator": "roll.cc",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://roll.cc",
    "directoryUrl": "https://roll.cc/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "roll.cc"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "SpRhFI-KodLXNsPtx5VegP9uKBARqbdBz-RRp4PxC7I",
        "alg": "EdDSA",
        "kid": "Dk9feY955ckA6tUQq4p8b9kdOQAVyUeqXEiQqrfhuKs",
        "jkt": "Dk9feY955ckA6tUQq4p8b9kdOQAVyUeqXEiQqrfhuKs"
      }
    ]
  },
  {
    "agentId": "romybot",
    "operator": "romy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://romy.app",
    "directoryUrl": "https://romy.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "romy.app"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "OaF2nEpa7a2Ov_wjhk1s-fwRS7u0HAwck-y0iH-ighM",
        "alg": "EdDSA",
        "kid": "6r5CXCxQ3BHZU0LMLFWZmC_7p85vYJv2YnX6UQgvafk",
        "jkt": "6r5CXCxQ3BHZU0LMLFWZmC_7p85vYJv2YnX6UQgvafk"
      }
    ]
  },
  {
    "agentId": "roominate",
    "operator": "Roominate",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.roominate.co",
    "directoryUrl": "https://app.roominate.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.roominate.co"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "cJUCypFAOYBZn0CSmJOEpjOwzkOfUuVt6x2YWYhvJ_E",
        "alg": "EdDSA",
        "jkt": "MgR9AAKRdbeehyoRJRkJPQkBTHdvQGOb9TPT4SFNe6E"
      }
    ]
  },
  {
    "agentId": "rosterfilmbot",
    "operator": "RosterFilm",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://rosterfilm.com",
    "directoryUrl": "https://rosterfilm.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "rosterfilm.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ykFWKU07MoyW0vqmHPE_QiBemSPphX61OeMbeH2RDSU",
        "alg": "EdDSA",
        "jkt": "mXFin-X9jy5CHHalCSmcA-3WfJRiMiWfg9rKvLJIyJQ"
      }
    ]
  },
  {
    "agentId": "rugela",
    "operator": "Three Tablets",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://rugela.com",
    "directoryUrl": "https://rugela.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "rugela.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6-gRBM141cA4ykbuN0HWBHw2pyzJxeAnZ6Yaf1E7U6U",
        "alg": "EdDSA",
        "jkt": "B28mRRi-WPcjgn6tCTOmVvch-P8cBh7gLXUPaCCNoG4"
      }
    ]
  },
  {
    "agentId": "ryebot",
    "operator": "Rye",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://rye.xyz",
    "directoryUrl": "https://rye.xyz/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "rye.xyz"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "sage_shopping_agent",
    "operator": "Sage",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.sagelabs.ai",
    "directoryUrl": "https://www.sagelabs.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.sagelabs.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vn7Vr7fJIf-I8ETNb-l9JIy6ID3fiI4ShPdxcm9VsZM",
        "alg": "EdDSA",
        "kid": "c4UxjB1j7sk7IN2CdOVk7_B3ApE-p_uwkTQXY6nuNks",
        "jkt": "c4UxjB1j7sk7IN2CdOVk7_B3ApE-p_uwkTQXY6nuNks"
      }
    ]
  },
  {
    "agentId": "salmonberry",
    "operator": "Legislative Observer",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://legislative.observer",
    "directoryUrl": "https://legislative.observer/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "legislative.observer"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "no90BENVRpU_BDJ8VKsQf41WYp7A3nj5IH-HEAAu4tw",
        "alg": "EdDSA",
        "jkt": "jKISi8wPT8QsDm0H-an4qwc0dLziBGmmTAMx35Yub-w"
      }
    ]
  },
  {
    "agentId": "sam_strategic_accreditation_manager",
    "operator": "Jaali",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://sam-keys.jaali.workers.dev",
    "directoryUrl": "https://sam-keys.jaali.workers.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "sam-keys.jaali.workers.dev"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2JedfVPNEM7z1Oc9gFqUYxBpcVizu_umd0WNAUkdfig",
        "alg": "EdDSA",
        "jkt": "HLuQrLjGCyR84A_uLq0OcPJwN-pfaF__uzAm_flbP1Q"
      }
    ]
  },
  {
    "agentId": "sanechoicecheckup",
    "operator": "SaneChoice",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.sanechoice.cloud",
    "directoryUrl": "https://www.sanechoice.cloud/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.sanechoice.cloud"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QhnT6b3L6aT3ANJinc4recLNyKx9kxEKXxAvYekLd6U",
        "alg": "EdDSA",
        "jkt": "5GEWAjoEcMeEehaf8Lcnu7Ey5MDtpQQj02xwOpSNv0s"
      }
    ]
  },
  {
    "agentId": "sapidusbot",
    "operator": "SapidusBot",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.mattiza.net",
    "directoryUrl": "https://bot.mattiza.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.mattiza.net"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "c6ZBYmU_dMwtmxthshIGVr5rh-sU2WUth-jZG_IYh6c",
        "alg": "EdDSA",
        "jkt": "SaHwziSd02xZR0asO3jLFL3HJQrregL_OKDssCypXbk"
      }
    ]
  },
  {
    "agentId": "scavobot",
    "operator": "Scavo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://scavo.ai",
    "directoryUrl": "https://scavo.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "scavo.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5yj810_eODXRf6TQmDoVC4vruOH5bxkxEMaFSub8Tmk",
        "alg": "EdDSA",
        "jkt": "TRvc62U4tBmDHfhzl1-3VuPXmbz6gAZJ-mT7zNPysgM"
      }
    ]
  },
  {
    "agentId": "scientificadvisorbot",
    "operator": "Scientific Advisor",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://scientific-advisor.com",
    "directoryUrl": "https://scientific-advisor.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "scientific-advisor.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yIdkZOdbETbOTao-1FGfFJT0JicMrVnCy87NcRnmqJU",
        "alg": "EdDSA",
        "jkt": "4ERoymLXfMw3D1zpSOgeR_b17-UPkPBb52F6c334mlI"
      }
    ]
  },
  {
    "agentId": "scoopfeedbot",
    "operator": "Scoop Medya",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://studio.scoopmedya.com",
    "directoryUrl": "https://studio.scoopmedya.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "studio.scoopmedya.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kMYekOySgnYxQbXb6dBeXvMlMObJlV34FB5dc_0L3OA",
        "alg": "EdDSA",
        "jkt": "MNXp8dVnqJ4WGNjmCEWsK-uAtJAd-ZEyb0XxD-OCFfY"
      }
    ]
  },
  {
    "agentId": "scoutsentinelbot",
    "operator": "ScoutSentinel",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.scoutsentinel.com",
    "directoryUrl": "https://api.scoutsentinel.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.scoutsentinel.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dzXY1TkHuP3xesXcBB7LrT7M4y9niRdvZlK4Efh6RUE",
        "alg": "EdDSA",
        "kid": "x8UKMlKkoxPWQgOj6z-83oCTQkooehRDHNXuTGyq1-E",
        "jkt": "x8UKMlKkoxPWQgOj6z-83oCTQkooehRDHNXuTGyq1-E"
      }
    ]
  },
  {
    "agentId": "scoutybot",
    "operator": "Scouty",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://scouty.to",
    "directoryUrl": "https://scouty.to/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "scouty.to"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Mz9etP8iEJSP_XsTAnjfNq3ClKxJ2S7-1kMnt0EMOTg",
        "alg": "EdDSA",
        "jkt": "5x1pg1eWDJRgEO55Jyn3ocv7-SOjWXxG1lzEaDA39H0"
      }
    ]
  },
  {
    "agentId": "scovantbot",
    "operator": "Scovant",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.scovant.com",
    "directoryUrl": "https://bot.scovant.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.scovant.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "syqhR5JvtIUwXdIRIU3qiWjJEl4nlW5xhekdDbtA76g",
        "alg": "EdDSA",
        "jkt": "kwbnDa7I5LGXlTLcmXabxAtwM5NDXEU6EZrY11TA-p8"
      }
    ]
  },
  {
    "agentId": "scratchiehubbot",
    "operator": "ScratchieHub",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://scratchiehub.com",
    "directoryUrl": "https://scratchiehub.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "scratchiehub.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ezIZWwS2V64ozuk9bF_23bPrY4ihmOfBiIAAkYxOano",
        "alg": "EdDSA",
        "jkt": "PY-pop12MVU50qpvM4xMNSjs6dh5gznJuSHW1Z-sJ68"
      }
    ]
  },
  {
    "agentId": "searchsg_crawler",
    "operator": "Unknown",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.workflow.search.gov.sg",
    "directoryUrl": "https://api.workflow.search.gov.sg/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.workflow.search.gov.sg"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XIBCmAgECX3mPPfG_B0VKK9tvGuvPYtGhZArku76Lh8",
        "alg": "EdDSA",
        "jkt": "zvawwU7J8OVwoTuWNl64_JFwShKx4mfxAHaAl7O6lRk"
      }
    ]
  },
  {
    "agentId": "sebtechdevbot",
    "operator": "SebTechDev",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://sebtechdev.com",
    "directoryUrl": "https://sebtechdev.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "sebtechdev.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "9wlXFZRLXMGV_VxpM_ls48mVPDggl85dCEDymBv04eM",
        "alg": "EdDSA",
        "kid": "etn_AtTbmeAimLDbRNbtllCKRtP02SS2h16L6T32jjM",
        "jkt": "etn_AtTbmeAimLDbRNbtllCKRtP02SS2h16L6T32jjM"
      }
    ]
  },
  {
    "agentId": "secai_agent",
    "operator": "Tech Steps LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://secai.techsteps.ae",
    "directoryUrl": "https://secai.techsteps.ae/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "secai.techsteps.ae"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "rZ0X578Mfmvic9MT5BgYHQYKLUJycnE0qJJeh4QJZOY",
        "alg": "EdDSA",
        "jkt": "9SlcxLhGcFU-_OKg2Pnypqe4J3vIaRrai_L8l0iGzwQ"
      }
    ]
  },
  {
    "agentId": "secondsource",
    "operator": "Second Source",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.secondsource.tech",
    "directoryUrl": "https://app.secondsource.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.secondsource.tech"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "pToLsrJnPqNwC8ZgCdtSP4uwojy51xNs5AU3GGi90o4",
        "alg": "EdDSA",
        "kid": "s7eWt16vJoo43m3ODNCao9vz_N5UxWyOfsWH-A3Y9sg",
        "jkt": "s7eWt16vJoo43m3ODNCao9vz_N5UxWyOfsWH-A3Y9sg"
      }
    ]
  },
  {
    "agentId": "sendtillybot",
    "operator": "SendTilly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.sendtilly.com",
    "directoryUrl": "https://bot.sendtilly.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.sendtilly.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GrbTV0jIE38Kza8xUfh8XlQhetoDu7BRGYojt6NhMjk",
        "alg": "EdDSA",
        "jkt": "WX54YC9MtRJgen4MIwiTmTBEhbLGHKn9pzJZ13Y71VU"
      }
    ]
  },
  {
    "agentId": "seoaiauditsbot",
    "operator": "SEO AI Audits",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://seoaiaudits.com",
    "directoryUrl": "https://seoaiaudits.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "seoaiaudits.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "BB97DxGiwUcG01jQEQgJnmMHosZF8LqEVtmgVO9iFoY",
        "alg": "EdDSA",
        "kid": "lCSa1u6MIPMX8XfLLqvA26XsgCITMEaVEfHjmQxmOIs",
        "jkt": "lCSa1u6MIPMX8XfLLqvA26XsgCITMEaVEfHjmQxmOIs"
      }
    ]
  },
  {
    "agentId": "seorcebot",
    "operator": "seorce",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api3.seorce.com",
    "directoryUrl": "https://api3.seorce.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api3.seorce.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "BWV35eFBjiErW514tBc2PMDz935f9ysh6-qkm_xtA8s",
        "alg": "EdDSA",
        "jkt": "f7tFXIRknrBPlCGW-XgHCVnK_adb-Ps6gwjKSRTT87U"
      }
    ]
  },
  {
    "agentId": "seoscorebot",
    "operator": "seoscore",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://seoscore.app",
    "directoryUrl": "https://seoscore.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "seoscore.app"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fM7CPlpPu0hVJ5eiiY7GsijKAColeQvC4XWXLnG7ZyU",
        "alg": "EdDSA",
        "jkt": "dKv6HDSah__fuP7m8wvz4GuphjRbcOwQ8-sxO8-a0d0"
      }
    ]
  },
  {
    "agentId": "sepnia_conector",
    "operator": "SepnIA",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://sepnia.com",
    "directoryUrl": "https://sepnia.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "sepnia.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "iXlLWajBvZpmea8eR4LxAVV40wWItQVlkxm5c2ajLnE",
        "alg": "EdDSA",
        "jkt": "ctRqtUCWQmi2hwUdbPmUmi6Uyh4PQbpmAcpdT21AUlE"
      }
    ]
  },
  {
    "agentId": "serenereader",
    "operator": "JonesLabs LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://serenereader.com",
    "directoryUrl": "https://serenereader.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "serenereader.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KKYB5DoEJgmvxVLpSavIiXcMToWv6B8nDKz9225aJNU",
        "alg": "EdDSA",
        "jkt": "HaqjRORYAgq0ALf0ZN62MlsyLEXSy0vTMn4SJ5nPnSM"
      }
    ]
  },
  {
    "agentId": "seymourbot",
    "operator": "see me please",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://seemeplease.com",
    "directoryUrl": "https://seemeplease.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "seemeplease.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RZILfJE2AklJx57FS-nIOQwVD7-L8Wlk4v80_7TlVWY",
        "alg": "EdDSA",
        "jkt": "vJAzUxQgr0Cr1UvHm1DFm0Q-dIaaJDLdElWdEKkGRtg"
      }
    ]
  },
  {
    "agentId": "shaveindexbot",
    "operator": "ShaveIndex",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://shaveindex.com",
    "directoryUrl": "https://shaveindex.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "shaveindex.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ZBiEVQ7XoXGYVMPZJo5AvakSCbcsNIK0hM19adA8E5o",
        "alg": "EdDSA",
        "jkt": "8D-Y345yPww6k5px2qqiO77licAzq-nYMB-QrH5GGvk"
      }
    ]
  },
  {
    "agentId": "shflbot",
    "operator": "Shfl",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.theshfl.com",
    "directoryUrl": "https://crawler.theshfl.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.theshfl.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "SUvO2tx_u7JVY1MBvPSuItfvxeXr1EJHQDdp6MtIRFk",
        "alg": "EdDSA",
        "jkt": "DNGQLg6yshCMjoG1KkU0CGEdOp7ttWXE_7ebXeTKzSY"
      }
    ]
  },
  {
    "agentId": "shieldmarc_uptime",
    "operator": "Shieldmarc",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://shieldmarc.com",
    "directoryUrl": "https://shieldmarc.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "shieldmarc.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "sI0Gbif6BVFLi8uYa6UksYuykE6sMDtCfFx54Nma0ic",
        "alg": "EdDSA",
        "kid": "u6JIexf8KHb1LxX2Ct00q140O1YF1rByLDNQZ9JUIXo",
        "jkt": "u6JIexf8KHb1LxX2Ct00q140O1YF1rByLDNQZ9JUIXo"
      }
    ]
  },
  {
    "agentId": "shopcheckbot",
    "operator": "Digitally Crafted",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://getshopcheck.com",
    "directoryUrl": "https://getshopcheck.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "getshopcheck.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "c1kU5WhlRhnvm7Ij6S7Iy9WxIlZm-JEeyFX34VzzF5A",
        "alg": "EdDSA",
        "kid": "EjApQmzTZBYW5A0iwAGg8iD_RNVxAW8r9bYc7t_M1jE",
        "jkt": "EjApQmzTZBYW5A0iwAGg8iD_RNVxAW8r9bYc7t_M1jE"
      }
    ]
  },
  {
    "agentId": "shopspotterbot",
    "operator": "ShopSpotter",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://shopspotter.co.uk",
    "directoryUrl": "https://shopspotter.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "shopspotter.co.uk"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WwxRxa_ij26FraI0iPzWRjQWXohMtSgvNVtizwtQYKg",
        "alg": "EdDSA",
        "jkt": "hrBWmAQU0hakqI9emXjWhBt8wrzUb81aeSTAEm9s3HM"
      }
    ]
  },
  {
    "agentId": "shotgeniusbot",
    "operator": "ShotGenius",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://shotgenius.app",
    "directoryUrl": "https://shotgenius.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "shotgenius.app"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "VdMWk_nUMOqpYbtGevI48IzYekWsO4CbSD6qxOa-HG4",
        "alg": "EdDSA",
        "kid": "6xE20xMxf79fTkcsLMjzbCJxYnhrrDItQst-AhV51gM",
        "jkt": "6xE20xMxf79fTkcsLMjzbCJxYnhrrDItQst-AhV51gM"
      }
    ]
  },
  {
    "agentId": "shulgobot",
    "operator": "ShulGo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://larry.shulgo.com",
    "directoryUrl": "https://larry.shulgo.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "larry.shulgo.com"
    ],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "silvestro",
    "operator": "Silverstream AI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://browserstream.silverstream.ai",
    "directoryUrl": "https://browserstream.silverstream.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "browserstream.silverstream.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QjEl5nC7TJDB892J4wcN5igFE55NVsyNj9LAjk42JNg",
        "alg": "EdDSA",
        "jkt": "hvvWf3_4WuRiMpZ-mnXrVScK163ioMTA3w1oJW_Iksc"
      }
    ]
  },
  {
    "agentId": "sisy",
    "operator": "MIMIR TECH",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mimir.vn",
    "directoryUrl": "https://mimir.vn/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mimir.vn"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "r8lWKjmPOdlS_NA7JII5rKPDWt-ks9_cUVnWVvnHTEE",
        "alg": "EdDSA",
        "jkt": "bwp9veedrJeooBLdvxPZVZOz2_sv8Mfx2mY4ArUXdvU"
      }
    ]
  },
  {
    "agentId": "site_qwality_monitor",
    "operator": "Site Qwality",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.siteqwality.com",
    "directoryUrl": "https://bot.siteqwality.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.siteqwality.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EHmvdyjiDoqgFsRPg2oiXIgaxJHcb6li0wFCz6oWtt0",
        "alg": "EdDSA",
        "kid": "ebSKrXbwB2C7im0EQn8qj_Ix3kv6ffhv7CddrxrCeK8",
        "jkt": "ebSKrXbwB2C7im0EQn8qj_Ix3kv6ffhv7CddrxrCeK8"
      }
    ]
  },
  {
    "agentId": "sitemapwardenbot",
    "operator": "Sitemap Warden",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.sitemapwarden.com",
    "directoryUrl": "https://www.sitemapwarden.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.sitemapwarden.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nwSd_5DDBmEo2ZhhgbcXvDWjoLWRXmnD9Qf6nrgCEi8",
        "alg": "EdDSA",
        "jkt": "WP9fQeDWXLgwCAJamkolbfAj5idH4kqoqv_eHMznFIc"
      }
    ]
  },
  {
    "agentId": "skeleton_key",
    "operator": "Skeleton Key",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://useskeletonkey.com",
    "directoryUrl": "https://useskeletonkey.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "useskeletonkey.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "3vghg21sabKkzblVZhUxxXB3Fq3PHE-PEwGVJPgAvlo",
        "alg": "EdDSA",
        "jkt": "I_-6kzXZQsplLXPdlxOF8z9gr4gLo2MYpIBT8ZYG_pg"
      }
    ]
  },
  {
    "agentId": "skyreader",
    "operator": "Skyreader",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.skyreader.app",
    "directoryUrl": "https://api.skyreader.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.skyreader.app"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "y0Zrv7zxZCEnRlUTLDr9CNEyRNrQEmXJpVGr1TabraI",
        "alg": "EdDSA",
        "jkt": "zJ5THx2yjkUyr9Ffe9vQjolbfEAkX0oiB5iz5eq6zE4"
      }
    ]
  },
  {
    "agentId": "slopsearch",
    "operator": "Christopher Albert",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://search.sloppy.at",
    "directoryUrl": "https://search.sloppy.at/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "search.sloppy.at"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "sgpglD2GXr4UVAI5xPNdZRHStWuPTPdCtpcn9_GsoOY",
        "alg": "EdDSA",
        "jkt": "TzUcdWegEAIeQimQSufg7UCntyejqhSC_8k7JPc09HI"
      }
    ]
  },
  {
    "agentId": "socallightsbot",
    "operator": "SoCal Lights (Forza-TEK)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://socallights.app",
    "directoryUrl": "https://socallights.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "socallights.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dLD7aOo3XzXmNpuRx9GE6bAwkZvnTIafWv4zFydu6ho",
        "alg": "EdDSA",
        "jkt": "jZk95nRqacqKPeyqi9YGBM-rTmY3zNmRn6_IdEuMjj0"
      }
    ]
  },
  {
    "agentId": "sogou_web_spider",
    "operator": "Sogou",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://zhanzhang.sogou.com",
    "directoryUrl": "https://zhanzhang.sogou.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "zhanzhang.sogou.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4l97FYVYxL7AXh2nQ3jGoIulxouDPGcwn_KBSa83Skg",
        "alg": "EdDSA",
        "jkt": "xCGIwOBDRSVD1tzUXTqk8blWel_YawCCN1blaUKWLqI"
      }
    ]
  },
  {
    "agentId": "soho_user",
    "operator": "District",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.getsoho.ai",
    "directoryUrl": "https://app.getsoho.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.getsoho.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fTrFDkYvQu9ZlQN7fmasFIZxFcrhoxwWSYR-Ltxo5hk",
        "alg": "EdDSA",
        "kid": "MeSTzVIOEZLaiKL9hmeugGRz-kpPpXDoNjChg72m27c",
        "jkt": "MeSTzVIOEZLaiKL9hmeugGRz-kpPpXDoNjChg72m27c"
      }
    ]
  },
  {
    "agentId": "sojournerbot",
    "operator": "Interdiction Studios",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://parallaxsearch.com",
    "directoryUrl": "https://parallaxsearch.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "parallaxsearch.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6mh5pUKvLV4_Zf6WIhFh7coBwxTaUGJSIk2NAm7JA6Q",
        "alg": "EdDSA",
        "jkt": "x8NQ3Ym_T0epFBgiTOLLU36e9kgvFOy-ONXEYYUF7gc"
      }
    ]
  },
  {
    "agentId": "solaranlagetippsbot",
    "operator": "solaranlage-tipps.de",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.solaranlage-tipps.de",
    "directoryUrl": "https://www.solaranlage-tipps.de/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.solaranlage-tipps.de"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uECR8FHHEMuPLk6xclOBA635-LrEd6RsN-xAI94921k",
        "alg": "EdDSA",
        "jkt": "wULJ7xgJiZwQ4u-36lMAafICDptkHUKXRM-RWpAlZLg"
      }
    ]
  },
  {
    "agentId": "soothbot",
    "operator": "Sooth",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://auth-api.sooth.fyi",
    "directoryUrl": "https://auth-api.sooth.fyi/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "auth-api.sooth.fyi"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "hPDdQPCOAuOZJRMRYz2bk-iMfMRbVDLYhj_K5fSEnaM",
        "alg": "EdDSA",
        "kid": "QPGYLQ_34elpZwHZZOyYV_zFOhYMjs4Och95uyExGMs",
        "nbf": 1784101914,
        "exp": 1815637914,
        "jkt": "QPGYLQ_34elpZwHZZOyYV_zFOhYMjs4Och95uyExGMs"
      }
    ]
  },
  {
    "agentId": "sourcedash",
    "operator": "Source Dashboard",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.sourcedashboard.co.uk",
    "directoryUrl": "https://www.sourcedashboard.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.sourcedashboard.co.uk"
    ],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "sozo_agent",
    "operator": "sozo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://trysozo.ai",
    "directoryUrl": "https://trysozo.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "trysozo.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "K2WoEqdsLC7W4z6i3afuNOB2Cy-twEamRqFLG-SRKxw",
        "alg": "EdDSA",
        "jkt": "mQgpYdO_bMRojzz7JWR4Z9uXQq5NqRGNDsu3bWzHTio"
      }
    ]
  },
  {
    "agentId": "spacepatrolsearch",
    "operator": "Spacepatrol",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://spacepatrol.org",
    "directoryUrl": "https://spacepatrol.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "spacepatrol.org"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kl50N5K_7KoU7EmOMSz5mnKgeff1ZRSJmlheXamQXm8",
        "alg": "EdDSA",
        "jkt": "ZEznpjyInMxvpmmLZzhcMZ1AvaRJ_BCmPEIxK3fGjxc"
      }
    ]
  },
  {
    "agentId": "spatula",
    "operator": "Accidentally Awesome Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://spatula.run",
    "directoryUrl": "https://spatula.run/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "spatula.run"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "UxUczsqhcCF6Gm43mfx47-c5NZg5F9U6rHzFa9B0new",
        "alg": "EdDSA",
        "jkt": "am9PFDXSkUlpg1rIBvVe3nHHOeW0rODU7HFOO5ag9VA"
      }
    ]
  },
  {
    "agentId": "spec27",
    "operator": "Safe Intelligence",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dashboard.spec27.ai",
    "directoryUrl": "https://dashboard.spec27.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dashboard.spec27.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ngA02wRPdK1C3d5dlYQMh2IHN4MVNoeKexdVMPLsFFk",
        "alg": "EdDSA",
        "jkt": "hDeCgDB8dX-vRmZiBFDBXCf3kub00MY01mI2LL3aK8Y"
      }
    ]
  },
  {
    "agentId": "specstream",
    "operator": "SpecStream",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://specstream.ai",
    "directoryUrl": "https://specstream.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "specstream.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nwDhbXpjIZ-LWfhu-frNoHRK4Mr1DYgFry92Dw3aYa8",
        "alg": "EdDSA",
        "kid": "6m5tJh8h5k72qW0an-uZFJbJxSc6FSzxKgLXWY1aDis",
        "jkt": "6m5tJh8h5k72qW0an-uZFJbJxSc6FSzxKgLXWY1aDis"
      }
    ]
  },
  {
    "agentId": "spotify_personalized_podcasts",
    "operator": "spotify",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://creators.spotify.com",
    "directoryUrl": "https://creators.spotify.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "creators.spotify.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "HEh5aImM6PXB1D6YjO1fa7mMgEgJh6Bg703C_nuqapw",
        "alg": "EdDSA",
        "jkt": "zB_sWO4Nk614mgJs8g2H56JclNpqrK_qBsbYtU_6YLo"
      }
    ]
  },
  {
    "agentId": "spread_link_preview",
    "operator": "Spread",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://joinspread.com",
    "directoryUrl": "https://joinspread.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "joinspread.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ih4mBLMp5eGAmDUVxjc3C83aDsbea0f0ufWihl9TKJE",
        "alg": "EdDSA",
        "jkt": "E6ei_y64sAwR0PUS1v-eCKIvdE3u6Ak58ysTHjN1vQU"
      }
    ]
  },
  {
    "agentId": "sprojektsbot",
    "operator": "SProjekts",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://sprojekts.com",
    "directoryUrl": "https://sprojekts.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "sprojekts.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "YKrANJiLnJs1d3QGX0s2u7qbvCATJ0t_oDaalDThW38",
        "alg": "EdDSA",
        "jkt": "DNjJabXZO107MhVxmeXbOK9GdcmYdaQmIUDYp8so8y8"
      }
    ]
  },
  {
    "agentId": "spyglasses",
    "operator": "Spyglasses",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.spyglasses.io",
    "directoryUrl": "https://www.spyglasses.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.spyglasses.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "HOcLXypRQSOQhhNIQiB0cJyWADn3mHHccOLWVOLckF8",
        "alg": "EdDSA",
        "jkt": "33ADskUIGpEdSpRcln3JPYnwSVgvssBLqDeos5dZkSE"
      }
    ]
  },
  {
    "agentId": "squishsignal",
    "operator": "SquishSignal",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.squishsignal.co.uk",
    "directoryUrl": "https://bot.squishsignal.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.squishsignal.co.uk"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "cYVEN6bSe9ueChayiQvQiwDVGuK7ErpRfDrYjGq1bWM",
        "alg": "EdDSA",
        "kid": "i0J1_P-z4_-Od_X7I_2tFcUu5cGMt_zf7kGMKwda_a4",
        "jkt": "i0J1_P-z4_-Od_X7I_2tFcUu5cGMt_zf7kGMKwda_a4"
      }
    ]
  },
  {
    "agentId": "stackscopebot",
    "operator": "DATAFREAK LTD",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://stackscope.dev",
    "directoryUrl": "https://stackscope.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "stackscope.dev"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "K9MgOHAgAWLqQiaevK8GVN4_TdoKXXZFee938oHE-50",
        "alg": "EdDSA",
        "kid": "s9GWIOswC66jLKjq8r-ofZyZVWjmnEbTYPXNcEIAJeE",
        "jkt": "s9GWIOswC66jLKjq8r-ofZyZVWjmnEbTYPXNcEIAJeE"
      }
    ]
  },
  {
    "agentId": "standingwirepropertybot",
    "operator": "StandingWire",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.standingwire.com",
    "directoryUrl": "https://www.standingwire.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.standingwire.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zygUNSC0vZMi-sx6aRq3Jf4XJNMWpVbqraFd30fBDpQ",
        "alg": "EdDSA",
        "jkt": "Isw0nrf27zX6gnc5p3yEezlUNz2wEdGbAdAOy1UEaBQ"
      }
    ]
  },
  {
    "agentId": "stanimir",
    "operator": "Stanimir",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://stanimir.rs",
    "directoryUrl": "https://stanimir.rs/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "stanimir.rs"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vpfvfXvtxPW6ErxJPV-Scc8OkTOBViR8R_5UcgE-QHI",
        "alg": "EdDSA",
        "jkt": "HAoJxq9zRsNeV7phJwNa_X_E2upRUUV0IhcLzKF1vP8"
      }
    ]
  },
  {
    "agentId": "stashlybot",
    "operator": "Stashly",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://stash.ly",
    "directoryUrl": "https://stash.ly/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "stash.ly"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "QtYInZDBON4tRJGwHuEiluqEBgp3Rvv9l91w9K0l-QY",
        "alg": "EdDSA",
        "jkt": "Mu9aUelYMwVt056F4IYXkd7rVOSfZymVpuYc87Af0VI"
      }
    ]
  },
  {
    "agentId": "stick_by_unlimited_golf",
    "operator": "Unlimited Golf",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://getunlimited.golf",
    "directoryUrl": "https://getunlimited.golf/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "getunlimited.golf"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KoVu2da0tDiqO5YGaRgyoSlzAWS8zWI_60hkD1jTWxw",
        "alg": "EdDSA",
        "jkt": "wFrhGSOG_eNB9Z_FMYiQSzWLWle-Bht0IOcAcP0a_GY"
      }
    ]
  },
  {
    "agentId": "storeprism",
    "operator": "StorePrism",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.storeprism.com",
    "directoryUrl": "https://api.storeprism.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.storeprism.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qIPBR72XQ4FEep54-sXZ0Mo3JjAR9-PEJ68E4w1GtKQ",
        "alg": "EdDSA",
        "jkt": "ehkA2qriJ8bqaQLREv6Y8srKM8nnKX2DiWRnRCNGLRU"
      }
    ]
  },
  {
    "agentId": "storerouterbot",
    "operator": "Octogen Systems, Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bots.octogen.ai",
    "directoryUrl": "https://bots.octogen.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bots.octogen.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KiRrChVk1FR3WGfjkT80HIyS9HWKiBE6twfXXiQodBA",
        "alg": "EdDSA",
        "jkt": "nAQZ2kg4zfO0MvCp-n3L3wopeGFjdGVixE9K2JbXKRo"
      }
    ]
  },
  {
    "agentId": "streetfeedbot",
    "operator": "StreetFeed",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://streetfeed.co",
    "directoryUrl": "https://streetfeed.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "streetfeed.co"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "p440sDSmZdudEG8NosA1-4mS-wQfzgaiOOE8aTG5tmM",
        "alg": "EdDSA",
        "kid": "YnTiHFlcqRq5zghqZXAAPVEj3kRLMYYgfTVuVvG6Fpo",
        "jkt": "YnTiHFlcqRq5zghqZXAAPVEj3kRLMYYgfTVuVvG6Fpo"
      }
    ]
  },
  {
    "agentId": "strivve_automation",
    "operator": "Strivve",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://signatures.cardsavr.io",
    "directoryUrl": "https://signatures.cardsavr.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "signatures.cardsavr.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7h6DEBOYP0ifgDocJ36fGrCfNfOutcAB6BFrdtlt2q0",
        "alg": "EdDSA",
        "kid": "kjDYjuHvQbyZu4c4YyzRTI5I1_GAUMmKk3_e0hV-UJ0",
        "nbf": 1784924915,
        "exp": 2100284915,
        "jkt": "kjDYjuHvQbyZu4c4YyzRTI5I1_GAUMmKk3_e0hV-UJ0"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "TFDNPD4kbl3kpO6IJ7rYvw-odHtLFXQUWMdzPW_k0A8",
        "alg": "EdDSA",
        "kid": "RrKZEzWC2GNXkoxngraQsWugImRYvPqs6Vt722Kvp9w",
        "nbf": 1784924915,
        "exp": 2100284915,
        "jkt": "RrKZEzWC2GNXkoxngraQsWugImRYvPqs6Vt722Kvp9w"
      }
    ]
  },
  {
    "agentId": "suggestapi_catalogbot",
    "operator": "SuggestAPI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://scrape.suggestapi.com",
    "directoryUrl": "https://scrape.suggestapi.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "scrape.suggestapi.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oiWrq65aStS09hZkyvjW7hBTIHq-lwV4Aq3iiH5lqTE",
        "alg": "EdDSA",
        "jkt": "4tANFnbOILYHNvufeiz4NyMyBXYgD8TpxoXgQH8ashs"
      }
    ]
  },
  {
    "agentId": "supercarmenubot",
    "operator": "SupercarMenu",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://supercarmenu.com",
    "directoryUrl": "https://supercarmenu.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "supercarmenu.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "jHaXlQnBJ5DguapYdlh_6pSE_gsxWTHDMIbGMlIeYLs",
        "alg": "EdDSA",
        "jkt": "V-vbz41BM1ZgP-C33g4vgOR1AxGpnPAIqrM3-9XzmDA"
      }
    ]
  },
  {
    "agentId": "supercurve_crawler",
    "operator": "Supercurve",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.supercurve.ai",
    "directoryUrl": "https://crawler.supercurve.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.supercurve.ai"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "j-yGC6YqAkfPKbBCjbTiHVlvZLz3yX9Xo36GyYxgj-8",
        "alg": "EdDSA",
        "kid": "1RzGPYfOqCGfiWleB0hTGOTTso13JRaXErJ9R2iNn7I",
        "jkt": "1RzGPYfOqCGfiWleB0hTGOTTso13JRaXErJ9R2iNn7I"
      }
    ]
  },
  {
    "agentId": "supergroup_user",
    "operator": "Super Nice Corp",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://supergroup.chat",
    "directoryUrl": "https://supergroup.chat/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "supergroup.chat"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "TPALgPeaturRatzYufwIYhUzdC_OkFdpgCzfmQFjLF4",
        "alg": "EdDSA",
        "kid": "AtoqTlEzpakS-HxnPbkR-oK-546nZea_xwloIWozy4c",
        "jkt": "AtoqTlEzpakS-HxnPbkR-oK-546nZea_xwloIWozy4c"
      }
    ]
  },
  {
    "agentId": "supporthubbot",
    "operator": "TeleCetli Kft. (trading as Gridex AI / SupportHub)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.support.gridex.ai",
    "directoryUrl": "https://api.support.gridex.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.support.gridex.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "T-1IyjFG7zvhzpxWaV54uYmLnG_4cTJfRFRLl_zqt_A",
        "alg": "EdDSA",
        "kid": "0-tdMsAe6k2-_6Xqu73ZsN2IJRhUC37AujyvBGPn0o8",
        "jkt": "0-tdMsAe6k2-_6Xqu73ZsN2IJRhUC37AujyvBGPn0o8"
      }
    ]
  },
  {
    "agentId": "suppsvergleich",
    "operator": "Kaiserlich Solutions",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://suppsvergleich.de",
    "directoryUrl": "https://suppsvergleich.de/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "suppsvergleich.de"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xr1mU0rYakZiu_ZsHmcK46DUxO8uST4cT3BYD_1oEEI",
        "alg": "EdDSA",
        "jkt": "ysdo1USpxdaAUoFnNEyu0elVmlDt9qbgHGszB3rS08s"
      }
    ]
  },
  {
    "agentId": "sutramx_monitor",
    "operator": "SutramX",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.sutramx.com",
    "directoryUrl": "https://api.sutramx.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.sutramx.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ecRlSoXxvg-m5irLwE1F_E5Jg7otqyTMXGoz-XE_RYk",
        "alg": "EdDSA",
        "jkt": "tP0phTJIxp_Bwp8R3-nM905jqZVrJWc2y1DSjvFzD_0"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EDu4g-05LBG5W0aidUas2vcz6e7tQa5LJnI1jV1LYFI",
        "alg": "EdDSA",
        "jkt": "I2DYIvN0sNpQW2SK5w-K0HAb73oJz9DtqbKKtHowA-E"
      }
    ]
  },
  {
    "agentId": "swappsybot",
    "operator": "Swappsy",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://swappsy.net",
    "directoryUrl": "https://swappsy.net/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "swappsy.net"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zenX37otwonqw0k4dTRjkFMY3Io14Lq5nAIRLNd_RmY",
        "alg": "EdDSA",
        "jkt": "gXurqK6MwGZBqCHrH5V0CC9_BWTLwfnIvUkPUInRjLQ"
      }
    ]
  },
  {
    "agentId": "synapsmedia_marketbot",
    "operator": "Triofan Software",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://market.bot.synapsmedia.com",
    "directoryUrl": "https://market.bot.synapsmedia.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "market.bot.synapsmedia.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8CwnTtYGtCJXrnjhTsjAiz4qc8wzoVN_xFyvoN3GknM",
        "alg": "EdDSA",
        "jkt": "3lIpndJOeJcCv3KpGB0mb9DRG800q8rUy2RAO731-ss"
      }
    ]
  },
  {
    "agentId": "synffbot",
    "operator": "synff",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.synff.co",
    "directoryUrl": "https://www.synff.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.synff.co"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "LNWrBnmo3Xrr8jvjbtxSI1efFqWh-BlZE2hwvf8ZapY",
        "alg": "EdDSA",
        "jkt": "8xAY_KFB0aWWREuYBj3zgXdWbLf1VdaPTNhp6gFKBvU"
      }
    ]
  },
  {
    "agentId": "syntoradatabot",
    "operator": "Syntora Data",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://syntoradata.com",
    "directoryUrl": "https://syntoradata.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "syntoradata.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uKLpyEEnHAAWTl-jkaM34ZKtUXgwZfV2tXdHA43TDDA",
        "alg": "EdDSA",
        "kid": "1F1dqxnM8hvXHY0G3Kwnw1t3d4IpLs3oyddx2hCmFlI",
        "jkt": "1F1dqxnM8hvXHY0G3Kwnw1t3d4IpLs3oyddx2hCmFlI"
      }
    ]
  },
  {
    "agentId": "tabtenderbot",
    "operator": "Tab Tender",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://tabtender.app",
    "directoryUrl": "https://tabtender.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "tabtender.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "OcewPLiGsolhNSRuYsB7rhysIcjH1O-nz_tA4nalIjc",
        "alg": "EdDSA",
        "kid": "vN73KCXtNO_mJ13GmmXaGb7-7jD1Cplc0nthtoUTguo",
        "jkt": "vN73KCXtNO_mJ13GmmXaGb7-7jD1Cplc0nthtoUTguo"
      }
    ]
  },
  {
    "agentId": "tagwatchbot",
    "operator": "Grip Analytics",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://tagwatch.grip-analytics.com",
    "directoryUrl": "https://tagwatch.grip-analytics.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "tagwatch.grip-analytics.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dwtjfhugiVav5OCzS8W4QVZiWB2aylQgCtIv9UfakCM",
        "alg": "EdDSA",
        "jkt": "GIR1B0zIS7c4KQNL3oBOW1gihjPWTTkR7dnFupXWdKg"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "s8nwXOC7zE42-iCCikOrz8XFDsGk_mT-nDwA79TzsKU",
        "alg": "EdDSA",
        "jkt": "QVF3hzYV0q6EeZQmYlQj8KofkyU3587jHI2YMwFfdio"
      }
    ]
  },
  {
    "agentId": "take_a_nap",
    "operator": "Take a NAP",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.takeanap.bg",
    "directoryUrl": "https://api.takeanap.bg/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.takeanap.bg"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7qAJg7QqtGez2pSASKMMMzVkm-cGHcgC_sRYJ-cPBzI",
        "alg": "EdDSA",
        "kid": "8dZtIWjABY_tEYb4K_gFBkqzA5E44jLTaoDd81hdtt0",
        "jkt": "8dZtIWjABY_tEYb4K_gFBkqzA5E44jLTaoDd81hdtt0"
      }
    ]
  },
  {
    "agentId": "talos_by_luccabuilds",
    "operator": "LuccaBuilds",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://talos.luccabuilds.com",
    "directoryUrl": "https://talos.luccabuilds.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "talos.luccabuilds.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "3wAwfWAF7qv-Fm8jCIElVNCYxJnt1OWn5qfOszQ3yzo",
        "alg": "EdDSA",
        "jkt": "cJT8k-Z5iNithKG36Gee1thIEP-HZKVEgYIWSB6VmC8"
      }
    ]
  },
  {
    "agentId": "tcgcomparebot",
    "operator": "TCGCompare Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.tcgcompare.com",
    "directoryUrl": "https://api.tcgcompare.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.tcgcompare.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "c4B022qB5NgH-441Algsf5woHj499kF4q6jlygBHL4g",
        "alg": "EdDSA",
        "kid": "oR4iQfrcTVQzMqOUT-AFjoWi3K1TSICeUoBrjjrWjJ0",
        "jkt": "oR4iQfrcTVQzMqOUT-AFjoWi3K1TSICeUoBrjjrWjJ0"
      }
    ]
  },
  {
    "agentId": "teardownbot",
    "operator": "Teardown",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.teardown.space",
    "directoryUrl": "https://www.teardown.space/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.teardown.space"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "_Gm-KvTt00J3xG33QI_YPiwI70wYprOvUbxEgFa16EM",
        "alg": "EdDSA",
        "kid": "xVyF_7tzbnzEUpcJBscL9ioAZk8ZYVl4CEzF92BITLc",
        "jkt": "xVyF_7tzbnzEUpcJBscL9ioAZk8ZYVl4CEzF92BITLc"
      }
    ]
  },
  {
    "agentId": "telintalebot",
    "operator": "Telintale LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://telintale.com",
    "directoryUrl": "https://telintale.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "telintale.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "brQfZnBLoHy_BViwPl7p_xI83Eo_LlBB207W5IAYyP8",
        "alg": "EdDSA",
        "jkt": "uiR7uqnlDOK9phb-58ikLC_R_UXZiReT4AqH2U5Vk-A"
      }
    ]
  },
  {
    "agentId": "teltech_ai_assistant",
    "operator": "TelTech",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ai.teltech.info",
    "directoryUrl": "https://ai.teltech.info/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ai.teltech.info"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2mEW_s9p5FMYL-tekve9ZC6MJ13PtsKysu5Fh3IdpRc",
        "alg": "EdDSA",
        "kid": "zpW2V-UEoYQJ7kb-kI-ttf3oELYFhsW1IGGyqGqwr14",
        "jkt": "zpW2V-UEoYQJ7kb-kI-ttf3oELYFhsW1IGGyqGqwr14"
      }
    ]
  },
  {
    "agentId": "tenderfans_event_harvester",
    "operator": "TenderFans LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://tenderfans.com",
    "directoryUrl": "https://tenderfans.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "tenderfans.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Y99yDsXxllBTSSkxcxpxEmK18WuRxMsgk_7fbzpKeb8",
        "alg": "EdDSA",
        "kid": "DMxaKvsNLa--peOwitbvLDIkMQce0XbBRWj7mIiwymQ",
        "jkt": "DMxaKvsNLa--peOwitbvLDIkMQce0XbBRWj7mIiwymQ"
      }
    ]
  },
  {
    "agentId": "teosetinvestbot",
    "operator": "Invest-Teoset",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.teoset.com",
    "directoryUrl": "https://bot.teoset.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.teoset.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dpTH0Y3P62JBBszGzS7JQVXDDkHa9Kwz28sezdgBoYk",
        "alg": "EdDSA",
        "kid": "1GUyBm-0rVvl64EYxxi5-AAhaXJTfzXxd0zIA14er2M",
        "jkt": "1GUyBm-0rVvl64EYxxi5-AAhaXJTfzXxd0zIA14er2M"
      }
    ]
  },
  {
    "agentId": "termsurebot",
    "operator": "Navanto Ltd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://termsure.co.uk",
    "directoryUrl": "https://termsure.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "termsure.co.uk"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EQuprxm0U4AzJTFiKEsQaRGOxL-3srANaN9pz-jUJeA",
        "alg": "EdDSA",
        "jkt": "TkP9DYeXYstl8ekrZ4N0VTtNfFFJ2kgM9XFIxvz4GxQ"
      }
    ]
  },
  {
    "agentId": "tersign_prober",
    "operator": "Tersign",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://prober.tersign.ai",
    "directoryUrl": "https://prober.tersign.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "prober.tersign.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "v3FVhWR5HFh292iLON6V6wre9IEg0NfYzA0ryDFr6Fw",
        "alg": "EdDSA",
        "kid": "yG3C3rEp9cEk6xButh6DdpIvSzaigIjDvBjhb7SmCfE",
        "jkt": "yG3C3rEp9cEk6xButh6DdpIvSzaigIjDvBjhb7SmCfE"
      }
    ]
  },
  {
    "agentId": "testoptim",
    "operator": "TestOptim",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.testoptim.com",
    "directoryUrl": "https://api.testoptim.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.testoptim.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5_v9nRplSrMNWdwTTA2C-AVwoq03lQ394g8ZMrgQREA",
        "alg": "EdDSA",
        "jkt": "TvKIJ364g_8AUuT-IkRBbqUsetJ9Y-PYJPzfnsvJr8M"
      }
    ]
  },
  {
    "agentId": "teteacarebot",
    "operator": "Tête-à-Care",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://teteacare.com",
    "directoryUrl": "https://teteacare.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "teteacare.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "gxLLfz0HmS2HtJLaTW1vVr1lkYyDYl9gTDdYlmwi85Y",
        "alg": "EdDSA",
        "jkt": "WP771EKCzTv-cKwsZkbxN8U4fDTVNHM_8ccNQKSgaDk"
      }
    ]
  },
  {
    "agentId": "therealdealbot",
    "operator": "Real Deal Technologies (The Real Deal)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.therealdeal.shop",
    "directoryUrl": "https://www.therealdeal.shop/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.therealdeal.shop"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ry0Wf8SJmz2szuW7ld6sfG-8voaKLR00e740lRj27lc",
        "alg": "EdDSA",
        "jkt": "DobjJS4Cdf820d_6_oKmZZcKKIMfX1Tql2CvdopvRwg"
      }
    ]
  },
  {
    "agentId": "therealregbot",
    "operator": "TheRealReg",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://therealreg.co.uk",
    "directoryUrl": "https://therealreg.co.uk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "therealreg.co.uk"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nxHTL4EDwnQGPJyPbqkgycFwCJs7UlXKu3ul2bKdYtc",
        "alg": "EdDSA",
        "kid": "8Yla_I_3ZLrEjCD9m2BVzXGF_7cFBKUUiVG6qNCzbkM",
        "jkt": "8Yla_I_3ZLrEjCD9m2BVzXGF_7cFBKUUiVG6qNCzbkM"
      }
    ]
  },
  {
    "agentId": "thespreadbot",
    "operator": "The Spread News",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://thespread.ca",
    "directoryUrl": "https://thespread.ca/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "thespread.ca"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vcueTKcm0XBLyVommQmXgaxA4Y1G-ePFb20wqFUdipg",
        "alg": "EdDSA",
        "kid": "6MS64J5fvL58WY4QwHyGIUKWZ26HU4zkGhDnAXlpVzg",
        "jkt": "6MS64J5fvL58WY4QwHyGIUKWZ26HU4zkGhDnAXlpVzg"
      }
    ]
  },
  {
    "agentId": "thicket",
    "operator": "Readthicket.com",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.readthicket.com",
    "directoryUrl": "https://app.readthicket.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.readthicket.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "mv2WMjXZ5jU2FEQFr_zJdqCla2EKQZUn4qfH85s_vH0",
        "alg": "EdDSA",
        "kid": "Xk1zTCaWGhn6jr9R4OFgRLp7fZriKX5_z_AmgS1bQW0",
        "jkt": "Xk1zTCaWGhn6jr9R4OFgRLp7fZriKX5_z_AmgS1bQW0"
      }
    ]
  },
  {
    "agentId": "tidewatch",
    "operator": "Orthogonal Otter UG (haftungsbeschränkt)",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.johannesotterbach.com",
    "directoryUrl": "https://bot.johannesotterbach.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.johannesotterbach.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "x9Z0W55Fc4Xsr7ea5nPOpgQCceow11uPxWUmksvTTeI",
        "alg": "EdDSA",
        "kid": "E8ECbwYx2MpMPCEAuejTnlaF6S9oRXHXPT1W2v9axyI",
        "jkt": "E8ECbwYx2MpMPCEAuejTnlaF6S9oRXHXPT1W2v9axyI"
      }
    ]
  },
  {
    "agentId": "tiresias",
    "operator": "raibit",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://raibit.ai",
    "directoryUrl": "https://raibit.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "raibit.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Obv6W4qJlfWtPYryACwtE7p7JouTJxMTqe-Jd_VjErA",
        "alg": "EdDSA",
        "jkt": "4ajFcrw4Yzr_zZq5bppeehjx4dKc0gRtxP1ud08L6zA"
      }
    ]
  },
  {
    "agentId": "tjekr",
    "operator": "Tjekr",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://tjekr.dk",
    "directoryUrl": "https://tjekr.dk/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "tjekr.dk"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "mW18Xig6J_uAEG_4EXJCQoKASIbU_U1m5mlZDt3vN64",
        "alg": "EdDSA",
        "jkt": "sL_I7SE5LA0E6PPIBYG_ZJBlA9dKnC6LB0uNDo27M-w"
      }
    ]
  },
  {
    "agentId": "tklinkcheckbot",
    "operator": "Twelve Kites",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.12kites.com",
    "directoryUrl": "https://www.12kites.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.12kites.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "caxjCJKQm9YXzarc5pttZdL-vSRSsVPJKQ0KyCQbSXw",
        "alg": "EdDSA",
        "jkt": "senHs6YOd_rC9yK-gTXeA9Un51mtHlxZQlXzxbh_ZJw"
      }
    ]
  },
  {
    "agentId": "tnothesiscrawler_3",
    "operator": "TNO",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://diamonds.tno.nl",
    "directoryUrl": "https://diamonds.tno.nl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "diamonds.tno.nl"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8sItUiWLcO1FmpG8h2xoKqqmzEHFg8gRwWKhMMk8Cow",
        "alg": "EdDSA",
        "kid": "1HXQ1mDP8S1pdbmRqTrtvfBZCV7l4lsSsa15_GPOrAU",
        "jkt": "1HXQ1mDP8S1pdbmRqTrtvfBZCV7l4lsSsa15_GPOrAU"
      }
    ]
  },
  {
    "agentId": "togetherloopbot",
    "operator": "POP World Media, LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://togetherloop.com",
    "directoryUrl": "https://togetherloop.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "togetherloop.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "116889Km_wiUajM0Bm-dghDBBLgBQ1vINl_U1D4bGT8",
        "alg": "EdDSA",
        "jkt": "3GG2a3bnNxG1z2SKJBnTwLuY2P-yYa8I-gb1HBNZzks"
      }
    ]
  },
  {
    "agentId": "tokenbelinfobot",
    "operator": "TokenBel",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://tokenbel.info",
    "directoryUrl": "https://tokenbel.info/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "tokenbel.info"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Tudttb10M7w9PilErW3MzCQTdzPUBDvA2Hoo36aIbGs",
        "alg": "EdDSA",
        "kid": "RM4PjQzgjHDY5FCphG5LdcvNiZSIWcVnXF8hZBsEbjY",
        "jkt": "RM4PjQzgjHDY5FCphG5LdcvNiZSIWcVnXF8hZBsEbjY"
      }
    ]
  },
  {
    "agentId": "tokimekibot",
    "operator": "TOKIMEKI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.tokimeki.tech",
    "directoryUrl": "https://bot.tokimeki.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.tokimeki.tech"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "iEVFjafwNcBEs6Cq5QaiHTOppVMHH8G7pOdZ1yOPiGU",
        "alg": "EdDSA",
        "jkt": "IWnunxLdQdwyJssr-Ru4vMQD5Ny5L-HJskSkU2dCH4I"
      }
    ]
  },
  {
    "agentId": "toque",
    "operator": "CoffeeIndex",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://toque.coffee",
    "directoryUrl": "https://toque.coffee/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "toque.coffee"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "JX5PRlEUbahinCCaUVuQMe47FDOn-N0GkNiNULylheU",
        "alg": "EdDSA",
        "jkt": "18efDYS1z8jX-EBYoOEIxTEeegd8oZuUkak6RzO7wBs"
      }
    ]
  },
  {
    "agentId": "town_cryer",
    "operator": "BendWebs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://towncryer.news",
    "directoryUrl": "https://towncryer.news/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "towncryer.news"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wujMO2LHCqZKjOhHlXdznziAsTmgnJYwXv-0Ktxb70Y",
        "alg": "EdDSA",
        "jkt": "V2lqK-KqTPRP9INNNNJg9JRHFl56QCcebHt0rvGXth8"
      }
    ]
  },
  {
    "agentId": "trackplanner_feed",
    "operator": "Trackplanner",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://trackplanner.io",
    "directoryUrl": "https://trackplanner.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "trackplanner.io"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "wPRgs29PhUHrAqqzTwOeREZQnN9sS12Plv1jpzbp-u0",
        "alg": "EdDSA",
        "kid": "un3hhPKuVotgeUaDXBWY50LnQiHHYpCD-5pNAjR16pk",
        "jkt": "un3hhPKuVotgeUaDXBWY50LnQiHHYpCD-5pNAjR16pk"
      }
    ]
  },
  {
    "agentId": "trademongobot",
    "operator": "TradeMongo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://trademongo.com",
    "directoryUrl": "https://trademongo.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "trademongo.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "JsWsruES8KiV5PXkhpBYELNcRx-FaQ7RRDPu44So0Ig",
        "alg": "EdDSA",
        "jkt": "m5s-I-A0m9EGYYPyOdi5ehhoMVJ8g2TZWWrGnhLvkbA"
      }
    ]
  },
  {
    "agentId": "trailweightsbot",
    "operator": "TrailWeights",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://trailweights.com",
    "directoryUrl": "https://trailweights.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "trailweights.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "R8wr9qf3R1C9HKJYZfxZSGUrTF5L6hgquVSm9KSsrxE",
        "alg": "EdDSA",
        "jkt": "2wGqaXmroh8Eto4t1k3Xhf91IyB3MF5bG0v18D_dEfs"
      }
    ]
  },
  {
    "agentId": "training_dental_bot",
    "operator": "training.dental",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://training.dental",
    "directoryUrl": "https://training.dental/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "training.dental"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oJ44MZEKNsy4djjqYoal9B4mcoYn1kICXz_BV6484MQ",
        "alg": "EdDSA",
        "kid": "za5bKyF7B81ZqafNFRi7_mb5dSm5Vw10K_D01IpG3V8",
        "jkt": "za5bKyF7B81ZqafNFRi7_mb5dSm5Vw10K_D01IpG3V8"
      }
    ]
  },
  {
    "agentId": "treasurevault",
    "operator": "TreasureVault",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://treasurevault.app",
    "directoryUrl": "https://treasurevault.app/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "treasurevault.app"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Am51c3uKOoaI3xkbDP5uUutIcxLnWb3MXt-dmJFx1K4",
        "alg": "EdDSA",
        "kid": "rjztwQC7jcV2pRMdcgXbm1Jd9iNS5Bjr6OfKO3ONQf0",
        "jkt": "rjztwQC7jcV2pRMdcgXbm1Jd9iNS5Bjr6OfKO3ONQf0"
      }
    ]
  },
  {
    "agentId": "triplec_gigguide",
    "operator": "Triple C Radio Association",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://triplec.fm",
    "directoryUrl": "https://triplec.fm/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "triplec.fm"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "g3yYb7-SZk0xZh1Hp-8x_QJDLpDquGhi-8yEdQW79NU",
        "alg": "EdDSA",
        "jkt": "pjSRjnuTl61eyfj0azRQVsbAFeJJjK8vmZ2bIKk3evA"
      }
    ]
  },
  {
    "agentId": "true_knife_xp_collector",
    "operator": "True Knife",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://trueknifescraper.breniza.com",
    "directoryUrl": "https://trueknifescraper.breniza.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "trueknifescraper.breniza.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fAe6ll14v9eCJk8cIkjeui6xud_mm03ckUudQpP8NJk",
        "alg": "EdDSA",
        "jkt": "5bZ4_vCjVc7q2J4gOrAp32ECvzIcnTGDsSBI8KeImdc"
      }
    ]
  },
  {
    "agentId": "trustedshops_ai_trust_audit_bot",
    "operator": "trstd",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ai-trust-audit.trustedshops.com",
    "directoryUrl": "https://ai-trust-audit.trustedshops.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ai-trust-audit.trustedshops.com"
    ],
    "category": "ai_agent",
    "keys": []
  },
  {
    "agentId": "trustlink_verificationagent",
    "operator": "Pearl Industry Network LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://vagent.trustlink360.com",
    "directoryUrl": "https://vagent.trustlink360.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "vagent.trustlink360.com"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "tulvezbot",
    "operator": "Tulvez",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.tulvez.com",
    "directoryUrl": "https://bot.tulvez.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.tulvez.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "XO7pqFmu3j_tirkjs_Q3f0lDHShLvX_nCW1SA0xbRbY",
        "alg": "EdDSA",
        "jkt": "lEJT_2sDotmdmXF_MRKcfK5xY8TT3rxoWF3--Jozg64"
      }
    ]
  },
  {
    "agentId": "twin",
    "operator": "Twin",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://prod.cua.twin.so",
    "directoryUrl": "https://prod.cua.twin.so/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "prod.cua.twin.so"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "dmLNlzacHdz-Q502ZpN2wxQR9VpMcaloLxX-f0DlE0M",
        "alg": "EdDSA",
        "jkt": "6n6E5zY6dLUtUCFuf9AmlgrDmSo_RsJSwhyGT5Sk6I4"
      }
    ]
  },
  {
    "agentId": "twin_sandbox",
    "operator": "Twin",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://sandbox.cua.twin.so",
    "directoryUrl": "https://sandbox.cua.twin.so/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "sandbox.cua.twin.so"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zArnXXGi4tBJiDTu4f0e-jvfMYgOnZfvx513z99fuJY",
        "alg": "EdDSA",
        "jkt": "yQq7_0F-DQifr0ecW9lLwWb8cI7MgL50disTsQePrQA"
      }
    ]
  },
  {
    "agentId": "twinagent",
    "operator": "Twin",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://signature-agents.twin.so",
    "directoryUrl": "https://signature-agents.twin.so/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "signature-agents.twin.so"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "ucpcheckerbot",
    "operator": "UCP Checker",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ucpchecker.com",
    "directoryUrl": "https://ucpchecker.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ucpchecker.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "q8ZW0cYPCa8kg6kChFCdzjOK9bMJ1LFsu7TVHO3uyj4",
        "alg": "EdDSA",
        "jkt": "K_DlV2MybPeetfVGaR5rbEeuXT-EkGBXL2dlVQazQiA"
      }
    ]
  },
  {
    "agentId": "ultron_collector",
    "operator": "Ultron Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://collector.bots.51ultron.com",
    "directoryUrl": "https://collector.bots.51ultron.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "collector.bots.51ultron.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8nuQGsiu_sN3TBhdVRoOY9tKrZn3Q2IH920QpsyTR-k",
        "alg": "EdDSA",
        "jkt": "1KJsSP6OrvikVI-KY-x1IM69j3TglEfwQ_7CWi6WGvE"
      }
    ]
  },
  {
    "agentId": "ultron_monitor",
    "operator": "Ultron Labs",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://monitor.bots.51ultron.com",
    "directoryUrl": "https://monitor.bots.51ultron.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "monitor.bots.51ultron.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "eUhAbgISeA3njfl737fBgkul1_ZrhRgs9IR9cdNp3E4",
        "alg": "EdDSA",
        "jkt": "am1yiVaH0O_QvRAqnDYCNS0zijr6tUP-58K80CrKO3E"
      }
    ]
  },
  {
    "agentId": "umbracocommunitybot",
    "operator": "Umbraco",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://community.umbraco.com",
    "directoryUrl": "https://community.umbraco.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "community.umbraco.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WnOknObxy6VCESvKeRk0_RXvCiDb-WxIHm0TbFByp9I",
        "alg": "EdDSA",
        "kid": "_en0q5oU5Wvk5GuVOKdzjpkZo63m3XmRTA_Ce9hz0XU",
        "jkt": "_en0q5oU5Wvk5GuVOKdzjpkZo63m3XmRTA_Ce9hz0XU"
      }
    ]
  },
  {
    "agentId": "uncanny_automator_mcp",
    "operator": "Uncanny Owl",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://mcp.automatorplugin.com",
    "directoryUrl": "https://mcp.automatorplugin.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "mcp.automatorplugin.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "jpZJZhY-ehjc1t2gSfgyEsEZqjAYMAxY0YjXQU4ElXE",
        "alg": "EdDSA",
        "kid": "xu9h199WCAaMxIyZrWgRwDVaNL5RKLk8dFhq4pz5HGQ",
        "jkt": "xu9h199WCAaMxIyZrWgRwDVaNL5RKLk8dFhq4pz5HGQ"
      }
    ]
  },
  {
    "agentId": "uncannyautomatorplatform",
    "operator": "Uncanny Owl",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.automatorplugin.com",
    "directoryUrl": "https://api.automatorplugin.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.automatorplugin.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "K1juvTe5-o5WhC0sN_-OOpZ5EnkPZ92zwwzaGsWetDs",
        "alg": "EdDSA",
        "jkt": "dvHSPWXfT0D3piStq0hYpgXoDik4tQo3iaJgBYZzEco"
      }
    ]
  },
  {
    "agentId": "unclench_ai",
    "operator": "Unclench.ai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.unclench.ai",
    "directoryUrl": "https://api.unclench.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.unclench.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5MSZTX60tFFu80LARFzP85c-JylNCb7-MgOQZw9J90o",
        "alg": "EdDSA",
        "jkt": "-xmsBZzF2xkC_vcYsd-RWSNmKMmphvMqtXwxib9-RKI"
      }
    ]
  },
  {
    "agentId": "unfragilebot",
    "operator": "Unfragile.ai",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://unfragile.ai",
    "directoryUrl": "https://unfragile.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "unfragile.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "qBWXZXuUU5T9IGU4hgv4Mzjj3l7fSyntdzXXB8XJD4U",
        "alg": "EdDSA",
        "kid": "ZYmDmBXQ6Jh0xryoG4wTPLXJ82A8A6PsfWXZpbRSqAo",
        "jkt": "ZYmDmBXQ6Jh0xryoG4wTPLXJ82A8A6PsfWXZpbRSqAo"
      }
    ]
  },
  {
    "agentId": "ungovr",
    "operator": "UnGovr.org",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ungovr.org",
    "directoryUrl": "https://ungovr.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ungovr.org"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "s23vOqtX4D4qwmSGiDA7aWks6wfHl1-U3OAcCrpMnpI",
        "alg": "EdDSA",
        "kid": "gze3b48cw1h5dY3DAVXoHq0whl4F34RCfqOoFtKiWM0",
        "nbf": 1793666716,
        "exp": 1825202716,
        "jkt": "gze3b48cw1h5dY3DAVXoHq0whl4F34RCfqOoFtKiWM0"
      }
    ]
  },
  {
    "agentId": "unrote_assist",
    "operator": "Unrote",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://unrote.ai",
    "directoryUrl": "https://unrote.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "unrote.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "fic0Xf5FrFD_wS2qLLVNjK-MGbgMnKELTW96dNKEzPo",
        "alg": "EdDSA",
        "jkt": "Wr104AgdZU3b2HwvzoJ0_sgK63I96jTlMLstVIcNqbA"
      }
    ]
  },
  {
    "agentId": "upify",
    "operator": "UPIFY",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dash.myupify.com",
    "directoryUrl": "https://dash.myupify.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dash.myupify.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "J4Nqf0zbshK1uDLGxfaNA7PztDs-wNYK8c_Pa6wtZ5E",
        "alg": "EdDSA",
        "jkt": "pueXgQn1VMWZch682Mdk9U2sh1qR1Aggz_MuAuXydts"
      }
    ]
  },
  {
    "agentId": "uptimeobserver_bot",
    "operator": "UptimeObserver",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://uptimeobserver.com",
    "directoryUrl": "https://uptimeobserver.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "uptimeobserver.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5UDDmUHchDh843rYzHg0X1CjQwN15TxGO5ckxMjiNiM",
        "alg": "EdDSA",
        "kid": "WGIoXUQ_OpnUyhfQ-oBSzNqQpxB7NnGBqQcXVxYGuSc",
        "jkt": "WGIoXUQ_OpnUyhfQ-oBSzNqQpxB7NnGBqQcXVxYGuSc"
      }
    ]
  },
  {
    "agentId": "uptimo",
    "operator": "Uptimo-Monitor",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://uptimo.io",
    "directoryUrl": "https://uptimo.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "uptimo.io"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "2ItGNUZuTJUFpRCDiHuSdwBjiCSpTqeqUx1AR8rnMYI",
        "alg": "EdDSA",
        "jkt": "7ZMXIO0I5ZBG7e4_ZIEwRlTs43bjD6W1WkoPbjji9Fc"
      }
    ]
  },
  {
    "agentId": "urlertbot",
    "operator": "URLert",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.urlert.com",
    "directoryUrl": "https://www.urlert.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.urlert.com"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "usablenet_aqa_bot",
    "operator": "Usablenet Inc.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://aqa.usablenet.com",
    "directoryUrl": "https://aqa.usablenet.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "aqa.usablenet.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "PHCKZe2Do1-xgz5zZ0ZBvSSmHyVTLpN2keqZavecAuU",
        "alg": "EdDSA",
        "jkt": "xIuTxWWLSS2yT_AA4F39e1Gn1LsuzOKEQtPvHp096rI"
      }
    ]
  },
  {
    "agentId": "usereconomicbot",
    "operator": "User Economics",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://usereconomics.com",
    "directoryUrl": "https://usereconomics.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "usereconomics.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "eSVQUSRzzM--ev7_GIqSVhbx_qovIKL5j_CyBdXNA8s",
        "alg": "EdDSA",
        "kid": "3b0IlfR-l2SkBXh_zigYum8NxRjCnKkAdw0gbnmRQGQ",
        "jkt": "3b0IlfR-l2SkBXh_zigYum8NxRjCnKkAdw0gbnmRQGQ"
      }
    ]
  },
  {
    "agentId": "utliobot",
    "operator": "Loamier",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://utlio.com",
    "directoryUrl": "https://utlio.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "utlio.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "-gsJw_l8dXFNjo-rzrI-aB1Zt7MMXN8E0b9Q4jA8q2o",
        "alg": "EdDSA",
        "jkt": "j8akHJr38K6KlDWWycCYCOJlonXfR0UaRTy19VTopIA"
      }
    ]
  },
  {
    "agentId": "utsolurbot",
    "operator": "utsolur.is",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://utsolur.is",
    "directoryUrl": "https://utsolur.is/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "utsolur.is"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "yFL-5V3ZnwdAbNRqfBudgZUohB9q9x6KOvvk_HYzyLo",
        "alg": "EdDSA",
        "kid": "a4_HoRU1VFarZU7LHk3OSovAK7lrsbJ-kyan7MFOW14",
        "jkt": "a4_HoRU1VFarZU7LHk3OSovAK7lrsbJ-kyan7MFOW14"
      }
    ]
  },
  {
    "agentId": "vardia_agent",
    "operator": "Vardia",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.vardia.co",
    "directoryUrl": "https://app.vardia.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.vardia.co"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Ydsp67ejs1IcYn3vayWOUW4DMjaaRL8oPEmku-ln9-c",
        "alg": "EdDSA",
        "jkt": "Mx7KYBTgVbcx0E4rjmoCjckHen-7ExIdevvVkCeXzNk"
      }
    ]
  },
  {
    "agentId": "vbase_agent",
    "operator": "VBase",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.vbase.co",
    "directoryUrl": "https://bot.vbase.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.vbase.co"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "9rZwQ01U9djDfYaF-fdrFcBLc2XaTKSlOGycDK75JhY",
        "alg": "EdDSA",
        "kid": "-Vl6Uya_zVtsICr27aGrW7o7lPzoIxZfbazlrgW33_s",
        "jkt": "-Vl6Uya_zVtsICr27aGrW7o7lPzoIxZfbazlrgW33_s"
      }
    ]
  },
  {
    "agentId": "veillevalobat",
    "operator": "Ouidou",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://veille.ia.tech.ouidou.fr",
    "directoryUrl": "https://veille.ia.tech.ouidou.fr/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "veille.ia.tech.ouidou.fr"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "kTABaAkYZVWpYAvYM0QwJ3JcI3O56hxGExa9BGyiCsU",
        "alg": "EdDSA",
        "jkt": "RY-A1VFviNtiFmQzv1KYBqa66RBKU-nRx-m6vM_ttbk"
      }
    ]
  },
  {
    "agentId": "veritasetbot",
    "operator": "Veritaset",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://veritaset.com",
    "directoryUrl": "https://veritaset.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "veritaset.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "SBjt3vj1UCUP66Jmeet9JyAq3TjiH8nC1rhsV7j1loI",
        "alg": "EdDSA",
        "jkt": "ZOz_0e5UsiL8pTyik0ZeyCvE_K5kzodFXNO7M6XufLg"
      }
    ]
  },
  {
    "agentId": "verticalebot",
    "operator": "Verticale",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://getverticale.com",
    "directoryUrl": "https://getverticale.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "getverticale.com"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nhLsT9bW68MRwHGK88XaToqs0wZ9s-AaokLvspbdwrc",
        "alg": "EdDSA",
        "jkt": "tNAcgJTo-7m7CoYeVgIJoetHVCgak5Qj5o2e9je6NMo"
      }
    ]
  },
  {
    "agentId": "verumecadobot",
    "operator": "VERUMECADO.AI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://verumecado.ai",
    "directoryUrl": "https://verumecado.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "verumecado.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6oCaCaU3x07cOi4Z0AsKIxX-XFYUBGLPrH3jBJjcgZ4",
        "alg": "EdDSA",
        "jkt": "McWYcvoWoOeMNSVF21NnCrjnv6bF3Jd40nAHPn-CVnw"
      }
    ]
  },
  {
    "agentId": "viacatholica",
    "operator": "BitCadence",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bitcadence.ai",
    "directoryUrl": "https://bitcadence.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bitcadence.ai"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "8peSJwQyfb01ekETQXzFiwAEJaNIfliuXE3ZD0mZmY8",
        "alg": "EdDSA",
        "jkt": "AwjvdZbdLx-wefOON4RYYp4IOlm8w9gDeBxnduo3jvc"
      }
    ]
  },
  {
    "agentId": "vibekingbot",
    "operator": "Vibeking",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://vibekingdevelopment.com",
    "directoryUrl": "https://vibekingdevelopment.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "vibekingdevelopment.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5kwSGAOMaMiaQa8HVeHsGwkF-UQFBJ8pFFxYbDjF5jM",
        "alg": "EdDSA",
        "jkt": "A4ubEIPhmN1abRBsoqAksT5F-UEDd6Uy4ZfQs96oeOk"
      }
    ]
  },
  {
    "agentId": "vibemap",
    "operator": "Vibemap",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.vibemap.com",
    "directoryUrl": "https://api.vibemap.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.vibemap.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RRtWp8FyL6P_SunWBOpiBER_QCmFH54-bAFTvu1R9Ss",
        "alg": "EdDSA",
        "jkt": "uXbACw_BVoUw_6gNy7Ffg1W9nWJHo_qzqih3Adrw01k"
      }
    ]
  },
  {
    "agentId": "vidiumbot",
    "operator": "Vidium",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot-directory.vidium.co",
    "directoryUrl": "https://bot-directory.vidium.co/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot-directory.vidium.co"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "LoKNl9cm_eFOQXR09upRH5n2SsgWprMQSserHu8JRLY",
        "alg": "EdDSA",
        "jkt": "AGOaJ7iI-I9-OH0FpGIF-0_-WcN21d3FPrEVojBkPWI"
      }
    ]
  },
  {
    "agentId": "vierlessbot",
    "operator": "VIERLESS GmbH",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://portal.vierless.de",
    "directoryUrl": "https://portal.vierless.de/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "portal.vierless.de"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Z-wcccAz-vTUaxqmuIXSY364U9CBG9vnUYUj6FjbBqs",
        "alg": "EdDSA",
        "jkt": "FJ1_lBTjPDZxhmSjOrv4vKqmG7cRa6F8vqrTQAgM_vw"
      }
    ]
  },
  {
    "agentId": "vigensa",
    "operator": "Vigensa",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.vigensa.com",
    "directoryUrl": "https://www.vigensa.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.vigensa.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "nZB1WDT6uWfetpeisgIviY1qDQVT6i_RKmsQmiZiK_k",
        "alg": "EdDSA",
        "kid": "Xo3rD6MAubi9e6rMs9F--0r1P6N4aObaBpvhIBpx-CE",
        "jkt": "Xo3rD6MAubi9e6rMs9F--0r1P6N4aObaBpvhIBpx-CE"
      }
    ]
  },
  {
    "agentId": "visually_io_shopify_editor",
    "operator": "Visually.io",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://visually.io",
    "directoryUrl": "https://visually.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "visually.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "hVNmiSZbRNm1oEWZpzJdn4qOy9tynnWIdTHhGKxnRhc",
        "alg": "EdDSA",
        "kid": "fmhbszwgFdOwiIsMh2w4qMKe_WEJ3a_v6B-MV-NXmU4",
        "jkt": "fmhbszwgFdOwiIsMh2w4qMKe_WEJ3a_v6B-MV-NXmU4"
      }
    ]
  },
  {
    "agentId": "vitalsentinel_bot",
    "operator": "VitalSentinel",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.vitalsentinel.com",
    "directoryUrl": "https://app.vitalsentinel.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.vitalsentinel.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "uFHBa8CT9WHzygJCLUZfNTkghO3dQKTIujkH_H8Cf9A",
        "alg": "EdDSA",
        "kid": "U9AWVzR6ZVuhurYFypbCTD0ZQtlY3HK4VIuso2eYF48",
        "jkt": "U9AWVzR6ZVuhurYFypbCTD0ZQtlY3HK4VIuso2eYF48"
      }
    ]
  },
  {
    "agentId": "vo1searchbot",
    "operator": "VO1",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.vo1search.com",
    "directoryUrl": "https://app.vo1search.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.vo1search.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "WeagG11KibNzh8xfhBVrHKDs08TNg6efqCrEs357rlc",
        "alg": "EdDSA",
        "jkt": "IoRgy1cD2aWaIOtJUoliqM3Dzu--MCv99xQLsgN2vBs"
      }
    ]
  },
  {
    "agentId": "vouch_by_hitpay",
    "operator": "HitPay Payment Solutions Inc",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://vouch.hitpay.dev",
    "directoryUrl": "https://vouch.hitpay.dev/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "vouch.hitpay.dev"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "5uXK-O90mgl7QmRNga8lI4hx-1yu0ZF3LnJGyvmotMA",
        "alg": "EdDSA",
        "jkt": "9EQ5bZMc4Thl2-HLIMgoNF_FhSE-_rmgZhHkpxLOxB0"
      }
    ]
  },
  {
    "agentId": "voxunobot",
    "operator": "VoxUno",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.voxuno.ai",
    "directoryUrl": "https://app.voxuno.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.voxuno.ai"
    ],
    "category": "autonomous_agent",
    "keys": []
  },
  {
    "agentId": "vpshostreviewbot",
    "operator": "VPS Host Review",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://vpshostreview.com",
    "directoryUrl": "https://vpshostreview.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "vpshostreview.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "zCL5g7PKQgAAAMKSyVJ0s_tnzqCMMECB63t7sqLM3UA",
        "alg": "EdDSA",
        "kid": "WXCi8wD70cCtYqaxftq2GFTS46cdnJPQf-8OkPO6ENg",
        "jkt": "WXCi8wD70cCtYqaxftq2GFTS46cdnJPQf-8OkPO6ENg"
      }
    ]
  },
  {
    "agentId": "vreaudigitalbot",
    "operator": "Beletage S.R.L.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://vreau.digital",
    "directoryUrl": "https://vreau.digital/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "vreau.digital"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "hQT08QfcYFtS0jDWG9mBY75MYVeRwfGjn4KxPdV5KVs",
        "alg": "EdDSA",
        "kid": "XVtMXO0J5bCCnl6mL35zdGCNGEhk1dB7Cfsk025of_g",
        "jkt": "XVtMXO0J5bCCnl6mL35zdGCNGEhk1dB7Cfsk025of_g"
      }
    ]
  },
  {
    "agentId": "vreauflorariebot",
    "operator": "SLIK INFORMATICA S.R.L.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://cauta.vreauflorarie.ro",
    "directoryUrl": "https://cauta.vreauflorarie.ro/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "cauta.vreauflorarie.ro"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "TEGZCOfSioCT_rkFnPsdnUuvkIy7NkkHkLKZOlMN8FU",
        "alg": "EdDSA",
        "jkt": "NEoJ1Gv29C0e7N0sqjCRcb-kfx6cMt7vwkn_vhQf4fg"
      }
    ]
  },
  {
    "agentId": "vxbe_buddy",
    "operator": "VXBE",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot.vxbe.space",
    "directoryUrl": "https://bot.vxbe.space/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot.vxbe.space"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "neZAJLq2jMBPZfTYkWZf4VrXT1K3qWkWOjKDv_cfcVo",
        "alg": "EdDSA",
        "jkt": "AAuaqQknhvx8LMFH3fmXjs-jaFuSP5dP5AdJuD7-GQk"
      }
    ]
  },
  {
    "agentId": "wappalyzerbot",
    "operator": "Wappalyzer",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.wappalyzer.com",
    "directoryUrl": "https://api.wappalyzer.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.wappalyzer.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RyuCEurHKp0c1GZKvT85aOHcn5tK9jZshdypUptfJ38",
        "alg": "EdDSA",
        "kid": "R4g1--FC1fFbRopBqDo-mnRLdcCAgG9WU4xW4bjUjfQ",
        "jkt": "R4g1--FC1fFbRopBqDo-mnRLdcCAgG9WU4xW4bjUjfQ"
      }
    ]
  },
  {
    "agentId": "watchforbot",
    "operator": "WatchFor",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://watchfor.io",
    "directoryUrl": "https://watchfor.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "watchfor.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Znd2EB4U_SShX9ht7BY8avDBcDUrSJ-ndXP6QufppH4",
        "alg": "EdDSA",
        "kid": "BOtvqWNOvlmOUZNVE2MMbkWVpAz9QVgZIOSsMJTivg0",
        "nbf": 1787900000,
        "exp": 1850990400,
        "jkt": "BOtvqWNOvlmOUZNVE2MMbkWVpAz9QVgZIOSsMJTivg0"
      }
    ]
  },
  {
    "agentId": "watchmyrivalsbot",
    "operator": "WatchMyRivals",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://watchmyrivals.com",
    "directoryUrl": "https://watchmyrivals.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "watchmyrivals.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "EDt78VmWr-2qaNEwEc2eSlGAH_kMN5sWNX003h2Il5k",
        "alg": "EdDSA",
        "kid": "nrxXxn44OVXD78XcekQCum_KdPR-qB560KHsYGGGXaE",
        "jkt": "nrxXxn44OVXD78XcekQCum_KdPR-qB560KHsYGGGXaE"
      }
    ]
  },
  {
    "agentId": "wbdk_catalogue",
    "operator": "What Boys Don't Know",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://whatboysdontknow.com",
    "directoryUrl": "https://whatboysdontknow.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "whatboysdontknow.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "N6BfZGUPnkAj4mvJs6i4BAL8B9AIrSfho9KBT-IytFk",
        "alg": "EdDSA",
        "jkt": "BMX6njPdOPTFlaXAZ9XJsVud663bsMT57WhnzoaHELg"
      }
    ]
  },
  {
    "agentId": "webdetective",
    "operator": "daf",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://webdetective.daf-tech.com",
    "directoryUrl": "https://webdetective.daf-tech.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "webdetective.daf-tech.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "DsLjSxnOvgse_CtjLZy1RudL3JX5wbzOucKR9EKz03A",
        "alg": "EdDSA",
        "kid": "0wURea2wmJqb0q-USKHffLYaYn3bclo426D7bmj-tHY",
        "jkt": "0wURea2wmJqb0q-USKHffLYaYn3bclo426D7bmj-tHY"
      }
    ]
  },
  {
    "agentId": "webkernelai",
    "operator": "WebKernelAI",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://webkernelai.com",
    "directoryUrl": "https://webkernelai.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "webkernelai.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "refK2m7YjJgf72v0_JMPUWuhE1-DDFzAhvLGy_0gPqg",
        "alg": "EdDSA",
        "jkt": "LjeV_dGdzYB0MLfo8mdx4ArQi0gvG_2-O_ALtSGMe2A"
      }
    ]
  },
  {
    "agentId": "webmasterdienstcheck",
    "operator": "Webmasterdienst",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://check.webmasterdienst.nl",
    "directoryUrl": "https://check.webmasterdienst.nl/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "check.webmasterdienst.nl"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6IX6SvCAKfJ-IqX4qu1PNLEnBzOUWqy8h7Y0PNHUz9g",
        "alg": "EdDSA",
        "jkt": "ickg845MF_6-HwrqxlX5HPw90jJH7N-KPVXj5CVZ9dQ"
      }
    ]
  },
  {
    "agentId": "webmesh_agent",
    "operator": "Webmesh",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://agent.webmesh.ai",
    "directoryUrl": "https://agent.webmesh.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "agent.webmesh.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ihnMrBbo3WFd7wCOKBkcOr73CrAgkGIEaAQryO0OtS8",
        "alg": "EdDSA",
        "kid": "ocmJWjyVDuMUiyZMa6pOGrgx_dZhSnSDsz35hmN-k9k",
        "jkt": "ocmJWjyVDuMUiyZMa6pOGrgx_dZhSnSDsz35hmN-k9k"
      }
    ]
  },
  {
    "agentId": "webmesh_dns_doctor",
    "operator": "Webmesh",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://dnsdoc.webmesh.ai",
    "directoryUrl": "https://dnsdoc.webmesh.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "dnsdoc.webmesh.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "4v8asDg4CxdWNfGsZar1WFjw3oGQUzQ5IlWs-_4v8Cg",
        "alg": "EdDSA",
        "kid": "NIdpC3kzdLNrmpNKOKgsxzOvbR94x1tBU6UPFmW9_Gk",
        "jkt": "NIdpC3kzdLNrmpNKOKgsxzOvbR94x1tBU6UPFmW9_Gk"
      }
    ]
  },
  {
    "agentId": "webmesh_seo_agent",
    "operator": "Webmesh",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://seo.webmesh.ai",
    "directoryUrl": "https://seo.webmesh.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "seo.webmesh.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "oa4l7eOoSbjd83dbkruj1Yna0wHElhCKU1EGLWXp89s",
        "alg": "EdDSA",
        "kid": "b4kj5_G1pMGof3YxOm2wD7Pc4-oAuKBSkwOuIIOl6n0",
        "jkt": "b4kj5_G1pMGof3YxOm2wD7Pc4-oAuKBSkwOuIIOl6n0"
      }
    ]
  },
  {
    "agentId": "webobservationlab",
    "operator": "CardTraderLLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://crawler.cardtraderllc.com",
    "directoryUrl": "https://crawler.cardtraderllc.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "crawler.cardtraderllc.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "acbQNS3yCspTOMZMad-LafLaQJXSD_hQLdwt3L3SQq0",
        "alg": "EdDSA",
        "jkt": "S17gquXS1Q7lB3Dq6e7alMshdIhrRsX4xo2FVb__xYo"
      }
    ]
  },
  {
    "agentId": "wgrin_verify",
    "operator": "wgrin.org",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.wgrin.org",
    "directoryUrl": "https://api.wgrin.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.wgrin.org"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "eqDngbpgFbzKyoJ2w6j03XT6QKS_cFRx-JfBlQuQPk0",
        "alg": "EdDSA",
        "kid": "52qf287Gllyg2U-YtkEQoKA0mtC2CnmHPL2eNDerld4",
        "jkt": "52qf287Gllyg2U-YtkEQoKA0mtC2CnmHPL2eNDerld4"
      },
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "KvuZ9ONriPiui1NxrV4uNwKbfN77J7gIoRwCtZ8PT_I",
        "alg": "EdDSA",
        "kid": "-tCzUMez-Htb6uPtLIiYDfSHIwZoX8SO3AM0sD5EQII",
        "jkt": "-tCzUMez-Htb6uPtLIiYDfSHIwZoX8SO3AM0sD5EQII"
      }
    ]
  },
  {
    "agentId": "willow",
    "operator": "Willow Intelligence",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://willow.chat",
    "directoryUrl": "https://willow.chat/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "willow.chat"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Fbg08bTNle_Y9GghY7UdBJCB00utQbEzUkCxj4e8cIk",
        "alg": "EdDSA",
        "kid": "f4mGPdjeypaKE7mNOwoLX3pcXL5nGCr10G3Ei3_nQ5s",
        "nbf": 1795962162,
        "exp": 1827498222,
        "jkt": "f4mGPdjeypaKE7mNOwoLX3pcXL5nGCr10G3Ei3_nQ5s"
      }
    ]
  },
  {
    "agentId": "windowsforum_ai",
    "operator": "WindowsForum.com",
    "trustScope": "exact_uri",
    "canonicalAgentUri": "https://windowsforum.com/.well-known/http-message-signatures-directory/index.json",
    "directoryUrl": "https://windowsforum.com/.well-known/http-message-signatures-directory/index.json",
    "directoryHosts": [],
    "category": "search_crawler",
    "keys": []
  },
  {
    "agentId": "wiroreachbot",
    "operator": "Wiro",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://wiro.ae",
    "directoryUrl": "https://wiro.ae/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "wiro.ae"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "79VzWc4E5r6Bzx5WGFnptDp8ibUgkNUf4qOt58m5Ixo",
        "alg": "EdDSA",
        "jkt": "pAGezZT15_NMD2KTq5hmwE-OuvfvHtB4vHJNAoIgCwM"
      }
    ]
  },
  {
    "agentId": "wolfmoonbot",
    "operator": "Slackbax Media",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://getwolfmoon.com",
    "directoryUrl": "https://getwolfmoon.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "getwolfmoon.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Na2d9J0EibODuPNIbEERAUg05GCg0m3FWM5QNJmQEgc",
        "alg": "EdDSA",
        "jkt": "TtKlv1ZL_ffOjpYcU1kMBR37buKButTa8ic2SlHDnqA"
      }
    ]
  },
  {
    "agentId": "workana_site_review_crawler",
    "operator": "Workana",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://aon.workana.com",
    "directoryUrl": "https://aon.workana.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "aon.workana.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "h1_VdFPK-fkFzf0JGflXBWmBjRYwgIZajZoe3l3MCrw",
        "alg": "EdDSA",
        "jkt": "bqTShdLT1bX05h_OxTILAlUy6eyc_woNUEXGKtzpgME"
      }
    ]
  },
  {
    "agentId": "workhorsesitechecker",
    "operator": "Workhorse",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.builtbyworkhorse.com",
    "directoryUrl": "https://www.builtbyworkhorse.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.builtbyworkhorse.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "PzmlkC9e4VmButh6E1yrtIjlz_qa_DJN8xMS75bNr_U",
        "alg": "EdDSA",
        "jkt": "KdS-kq02bslgpjOdCaAMj3rPvBMziiZ95Aozi8eQ0T8"
      }
    ]
  },
  {
    "agentId": "wotwpsitecheck",
    "operator": "WotWP",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://wotwp.com",
    "directoryUrl": "https://wotwp.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "wotwp.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "IpK2L0O-viOCx4OLquxfv7bnT3mZ6YDdjBApQkYcHjM",
        "alg": "EdDSA",
        "jkt": "P2mjvE_2RBILGLxKfQks1EQT4VawNZaln2WylkssEGk"
      }
    ]
  },
  {
    "agentId": "wp_foreman",
    "operator": "WP Foreman",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.wpforeman.com",
    "directoryUrl": "https://app.wpforeman.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.wpforeman.com"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "xQqRrEaU5xCz7qvAmGLhr86kfwBXQUK852NoHFTM_tI",
        "alg": "EdDSA",
        "jkt": "ga3RAlemGTWd-7q4qt2NkUh2XtVrt8IXEvOleflaeVM"
      }
    ]
  },
  {
    "agentId": "wpcentrifybot",
    "operator": "WPCentrify",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://api.wpcentrify.com",
    "directoryUrl": "https://api.wpcentrify.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "api.wpcentrify.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "RMuIWdfhp6OQ2bHg_tPU03pIzvXB-q6U5lzZ04gnrsc",
        "alg": "EdDSA",
        "kid": "b-W8BmqCQE1ySSiyLa6ZhASTInJ-gff11nWPAhyV77k",
        "jkt": "b-W8BmqCQE1ySSiyLa6ZhASTInJ-gff11nWPAhyV77k"
      }
    ]
  },
  {
    "agentId": "wraptrackbot",
    "operator": "wraptrack",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://wraptrack.org",
    "directoryUrl": "https://wraptrack.org/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "wraptrack.org"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ryv5yqTOsxz6g2W2yu4hKS9SeWtHpg1715AQEjwLTy8",
        "alg": "EdDSA",
        "kid": "i_hUx4FOthCMRCEkC8CLmQnO9ykqBvIN-QKxgB9De4M",
        "jkt": "i_hUx4FOthCMRCEkC8CLmQnO9ykqBvIN-QKxgB9De4M"
      }
    ]
  },
  {
    "agentId": "wrenbot",
    "operator": "Wren",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://wren.is",
    "directoryUrl": "https://wren.is/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "wren.is"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "AX8eYNHfllFu7H8jxBPMo9_LiLdoW_ZnlyZqk1z2aWo",
        "alg": "EdDSA",
        "kid": "pnlI3X1ZxUTbY8IbPMGZbefQaI_NJiMk94HFM93ymtM",
        "nbf": 1788190552274,
        "jkt": "pnlI3X1ZxUTbY8IbPMGZbefQaI_NJiMk94HFM93ymtM"
      }
    ]
  },
  {
    "agentId": "wydtn",
    "operator": "Larry Match LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://wydtn.com",
    "directoryUrl": "https://wydtn.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "wydtn.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "YG2bdtWyHSx1LpQBuZiDqe2WqEIH5ae9rRQQ0mQsrGo",
        "alg": "EdDSA",
        "jkt": "YkXInTBw8OEJKShf32BJSzqSgCKvsvd2HLVxbIXtiO8"
      }
    ]
  },
  {
    "agentId": "xray",
    "operator": "Dan Ryan",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://xray.dryan.tech",
    "directoryUrl": "https://xray.dryan.tech/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "xray.dryan.tech"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "tVkD7jPO4xXPEc8UBwDAq2uyr7DGdz-JUlcz78t7U8A",
        "alg": "EdDSA",
        "jkt": "sop7YMwmj6VZ4cbPewe_xbDoktkTVPjUwm7o-2OB6Kk"
      }
    ]
  },
  {
    "agentId": "yahoomailproxy_2",
    "operator": "Yahoo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://ecp.yusercontent.com",
    "directoryUrl": "https://ecp.yusercontent.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "ecp.yusercontent.com"
    ],
    "category": "link_preview",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "7wMERW7PFlh0g7fxX-_MyehP8wdarzCHqW5Tb4bPxNo",
        "alg": "EdDSA",
        "kid": "t3s0EQWUNsGG4cv5ulZBqKhKOhZGWlutQIjUAB-ntnY",
        "jkt": "t3s0EQWUNsGG4cv5ulZBqKhKOhZGWlutQIjUAB-ntnY"
      }
    ]
  },
  {
    "agentId": "ygs_group_falconer_scraper",
    "operator": "Unknown",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://bot-signature.gregoryscottdev.com",
    "directoryUrl": "https://bot-signature.gregoryscottdev.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "bot-signature.gregoryscottdev.com"
    ],
    "category": "ai_crawler",
    "keys": []
  },
  {
    "agentId": "yigobot",
    "operator": "Yigo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://yigo.kvchub.com",
    "directoryUrl": "https://yigo.kvchub.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "yigo.kvchub.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "V7UJNkThf-5uIR81lSjif-vTzOfesapvrD45Stms7VA",
        "alg": "EdDSA",
        "jkt": "HB6v4_0xjBNPcydBm2tdsiFfrmy5BFCXa9nQ78mXcbo"
      }
    ]
  },
  {
    "agentId": "yioopbot",
    "operator": "Seekquarry LLC",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://www.yioop.com",
    "directoryUrl": "https://www.yioop.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "www.yioop.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "I6_vDZlV-0EAxtNWL1OTxM56essaeNHCZtE_1x1x49w",
        "alg": "EdDSA",
        "jkt": "mIvtc7eL5hhdnFVItRtpLXH1V6E-ADSyJHSCtXgmsoE"
      }
    ]
  },
  {
    "agentId": "youbot",
    "operator": "You.com",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://you.com",
    "directoryUrl": "https://you.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "you.com"
    ],
    "category": "search_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "0DJXAmXhPs6hq-7SHZFAFJZHW2-8zQNh8wkdD8UKZSM",
        "alg": "EdDSA",
        "jkt": "5hbjTA0RjjhxRRquk32fSeRWfTgAdSHCZMK1afI1qvI"
      }
    ]
  },
  {
    "agentId": "zaltricchecker",
    "operator": "Zaltric",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://check.zaltric.com",
    "directoryUrl": "https://check.zaltric.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "check.zaltric.com"
    ],
    "category": "ai_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "6kD9VybB_25ME8V_4QihfwR860jhErQGlThJMdJJ3Yo",
        "alg": "EdDSA",
        "kid": "i00OHVfAA2azwnj5DY4YMMTzAQOqXdNgB1ninQ10GOs",
        "jkt": "i00OHVfAA2azwnj5DY4YMMTzAQOqXdNgB1ninQ10GOs"
      }
    ]
  },
  {
    "agentId": "zamenpricebot",
    "operator": "Zamen",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.zamen.io",
    "directoryUrl": "https://app.zamen.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.zamen.io"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "1hkglJMQPOmMr4IsWpnSmhOKqTZT5_FJYB_U6uAsJtU",
        "alg": "EdDSA",
        "kid": "BwWjZUlJQ_ORtzGBJ8noY-HVqLATqo8n-_u8CTg29xQ",
        "jkt": "BwWjZUlJQ_ORtzGBJ8noY-HVqLATqo8n-_u8CTg29xQ"
      }
    ]
  },
  {
    "agentId": "zetareticulicorpusbot",
    "operator": "ZETA-RETICULI.AI INC.",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://corpus.zeta-reticuli.ai",
    "directoryUrl": "https://corpus.zeta-reticuli.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "corpus.zeta-reticuli.ai"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "GGabnUKpkshYRN7-XBpPqfQQRj7Zz1Xe2kWRUKzWUI0",
        "alg": "EdDSA",
        "jkt": "BXGQ7LbO7yU2CjFTwPdfHXm5eQyegz1pStiWjcVZM1s"
      }
    ]
  },
  {
    "agentId": "zia",
    "operator": "Indeed",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://zia.indeed.com",
    "directoryUrl": "https://zia.indeed.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "zia.indeed.com"
    ],
    "category": "ai_assistant",
    "keys": []
  },
  {
    "agentId": "zipchatbot",
    "operator": "Zipchat Inc",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://app.zipchat.ai",
    "directoryUrl": "https://app.zipchat.ai/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "app.zipchat.ai"
    ],
    "category": "ai_assistant",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "ns7WQeNCqyOWcxfaqU8heN_vKLbPv_Kbnnbnk4AZG44",
        "alg": "EdDSA",
        "jkt": "28vle-P0wrtC-pdMQxGAxnYh74pVTG0wR9rEA9q6utQ"
      }
    ]
  },
  {
    "agentId": "zuwadubot",
    "operator": "Remiali",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://enrich.zuwadu.com",
    "directoryUrl": "https://enrich.zuwadu.com/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "enrich.zuwadu.com"
    ],
    "category": "ai_crawler",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "Ncqy2AoCu8XRT4xrEEmscAdja23OhWdhAjIN0VbqE_g",
        "alg": "EdDSA",
        "jkt": "Dr4wJWHgvEXVdwKQbPkyC3KY6m9Yo5YRRKHnvT41qEg"
      }
    ]
  },
  {
    "agentId": "zvelo_bot",
    "operator": "zvelo",
    "trustScope": "domain_well_known",
    "canonicalAgentUri": "https://fetch-bot.zvelo.io",
    "directoryUrl": "https://fetch-bot.zvelo.io/.well-known/http-message-signatures-directory",
    "directoryHosts": [
      "fetch-bot.zvelo.io"
    ],
    "category": "autonomous_agent",
    "keys": [
      {
        "kty": "OKP",
        "crv": "Ed25519",
        "x": "vkhWL-3_GAF45HAPji8KofrVbkeuim2MgpQ0Ll4IyEM",
        "alg": "EdDSA",
        "jkt": "D_RtHM9uBVqW-JpNQG-_ioMzFZwjicewpLOubh8Y0Ck"
      }
    ]
  }
];

/** Source metadata for the same agents, sorted by id. */
export const RADAR_AGENT_META: readonly RadarAgentMeta[] = [
  {
    "id": "37auditsbot",
    "slug": "37auditsbot",
    "name": "37AuditsBot",
    "operator": "37 Audits",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "4ort",
    "slug": "4ort",
    "name": "4ort",
    "operator": "4ort",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "7be",
    "slug": "7be",
    "name": "7BE",
    "operator": "7BE",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "9bot",
    "slug": "9bot",
    "name": "9bot",
    "operator": "9bot",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "a1_user",
    "slug": "a1-user",
    "name": "A1-User",
    "operator": "A1",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "a9n9_agent001",
    "slug": "a9n9-agent001",
    "name": "a9n9 agent001",
    "operator": "visybl",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "abarrotebot",
    "slug": "abarrotebot",
    "name": "AbarroteBot",
    "operator": "Mi Abarrote",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "accesssparkbot",
    "slug": "accesssparkbot",
    "name": "AccessSparkBot",
    "operator": "Inner Spark Media, LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "acurratebrandscan",
    "slug": "acurratebrandscan",
    "name": "AcurrateBrandScan",
    "operator": "Acurrate",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "adfenix_segmentation_crawler",
    "slug": "adfenix-segmentation-crawler",
    "name": "AdFenix Segmentation Crawler",
    "operator": "Realforce",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "admitindexbot",
    "slug": "admitindexbot",
    "name": "AdmitIndexBot",
    "operator": "Viera Professional Services",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "advitics_atlas",
    "slug": "advitics-atlas",
    "name": "Advitics-Atlas",
    "operator": "Covision Technology AS",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "agenstrybot",
    "slug": "agenstrybot",
    "name": "AgenstryBot",
    "operator": "Agenstry",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "agent_ready_report",
    "slug": "agent-ready-report",
    "name": "Agent Ready Report",
    "operator": "agenticplug.ai",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "agentdrives_agent",
    "slug": "agentdrives-agent",
    "name": "AgentDrives Agent",
    "operator": "AgentDrives",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "agentic_alexa",
    "slug": "agentic-alexa",
    "name": "Agentic Alexa",
    "operator": "Amazon (Agentic Alexa)",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "agentic_seo_check",
    "slug": "agentic-seo-check",
    "name": "Agentic SEO Check",
    "operator": "RIVI Software",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "agenticwebcensusbot",
    "slug": "agenticwebcensusbot",
    "name": "AgenticWebCensusBot",
    "operator": "Omitsis",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "agentreadywebsitebot",
    "slug": "agentreadywebsitebot",
    "name": "AgentReadyWebsiteBot",
    "operator": "AgentReadyWebsite",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "agentsycapturebot",
    "slug": "agentsycapturebot",
    "name": "AgentsyCaptureBot",
    "operator": "Agentsy",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "agi_agent_2",
    "slug": "agi-agent-2",
    "name": "AGI Agent",
    "operator": "AGI, Inc",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "agingresearchnewsbot",
    "slug": "agingresearchnewsbot",
    "name": "AgingResearchNewsBot",
    "operator": "AgingResearch.News",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "agorafcbot",
    "slug": "agorafcbot",
    "name": "AgoraFCBot",
    "operator": "Tricolor Agora",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "ahi_life_watcher",
    "slug": "ahi-life-watcher",
    "name": "AHI-Life-Watcher",
    "operator": "Align Horizons Inc.",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "ai_search_external",
    "slug": "ai-search-external",
    "name": "AI Search External",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "Cloudflare-AI-Search-External"
    ]
  },
  {
    "id": "aidealiobot",
    "slug": "aidealiobot",
    "name": "aidealioBot",
    "operator": "aidealio",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "aiorybot_user",
    "slug": "aiorybot-user",
    "name": "AioryBot-User",
    "operator": "Aiory",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "aiwebindex",
    "slug": "aiwebindex",
    "name": "AIWebIndex",
    "operator": "Lyrenth",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "algoprobot",
    "slug": "algoprobot",
    "name": "AlgoProBot",
    "operator": "AlgoProClub",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "algorithmnewsbot",
    "slug": "algorithmnewsbot",
    "name": "AlgorithmNewsBot",
    "operator": "AlgorithmNews",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "aliabot",
    "slug": "aliabot",
    "name": "AliaBot",
    "operator": "Alia",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "allyant_sitescan",
    "slug": "allyant-sitescan",
    "name": "Allyant SiteScan",
    "operator": "Allyant",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "alori_personal_assistant",
    "slug": "alori-personal-assistant",
    "name": "Alori Personal Assistant",
    "operator": "Alori",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "altziar_bot",
    "slug": "altziar-bot",
    "name": "altziar-bot",
    "operator": "altziar",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_ap_northeast_1",
    "slug": "amazon-bedrock-agentcore-browser-ap-northeast-1",
    "name": "Amazon Bedrock AgentCore Browser (AP Northeast)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_ap_south_1",
    "slug": "amazon-bedrock-agentcore-browser-ap-south-1",
    "name": "Amazon Bedrock AgentCore Browser (AP South)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_ap_southeast_1",
    "slug": "amazon-bedrock-agentcore-browser-ap-southeast-1",
    "name": "Amazon Bedrock AgentCore Browser (AP Southeast 1)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_ap_southeast_2",
    "slug": "amazon-bedrock-agentcore-browser-ap-southeast-2",
    "name": "Amazon Bedrock AgentCore Browser (AP Southeast)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_eu_central_1",
    "slug": "amazon-bedrock-agentcore-browser-eu-central-1",
    "name": "Amazon Bedrock AgentCore Browser (EU Central 1)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_eu_west_1",
    "slug": "amazon-bedrock-agentcore-browser-eu-west-1",
    "name": "Amazon Bedrock AgentCore Browser (EU West 1)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_us_east",
    "slug": "amazon-bedrock-agentcore-browser-us-east",
    "name": "Amazon Bedrock AgentCore Browser (US East 1)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_us_east_2",
    "slug": "amazon-bedrock-agentcore-browser-us-east-2",
    "name": "Amazon Bedrock AgentCore Browser (US East 2)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "amazon_bedrock_agentcore_browser_us_west",
    "slug": "amazon-bedrock-agentcore-browser-us-west",
    "name": "Amazon Bedrock AgentCore Browser (US West 2)",
    "operator": "Amazon",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "ameen",
    "slug": "ameen",
    "name": "Ameen",
    "operator": "Mahmood Thamer A. Alreefi (CR 201087-1, Bahrain)",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "anchor_browser",
    "slug": "anchor-browser",
    "name": "Anchor Browser",
    "operator": "Anchor",
    "kind": "AGENT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "Anchor Browser"
    ]
  },
  {
    "id": "anticlonebot",
    "slug": "anticlonebot",
    "name": "AntiCloneBot",
    "operator": "AntiClone",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "antunbot",
    "slug": "antunbot",
    "name": "AntunBot",
    "operator": "Antun",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "anysearchuser",
    "slug": "anysearchuser",
    "name": "AnySearchUser",
    "operator": "AnySearch",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "apify_website_content_crawler",
    "slug": "apify-website-content-crawler",
    "name": "Apify Website Content Crawler",
    "operator": "Apify",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "ApifyWebsiteContentCrawler"
    ]
  },
  {
    "id": "aporrhoiabot",
    "slug": "aporrhoiabot",
    "name": "AporrhoiaBot",
    "operator": "aporrhoia",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "appearance",
    "slug": "appearance",
    "name": "Appearance",
    "operator": "Appearance",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "appfoxsitecheck",
    "slug": "appfoxsitecheck",
    "name": "AppfoxSiteCheck",
    "operator": "appfox",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "appsupplyindexbot",
    "slug": "appsupplyindexbot",
    "name": "AppSupplyIndexBot",
    "operator": "App Supply Index",
    "kind": "BOT",
    "category": "ADVERTISING_AND_MARKETING",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "appwatchbot",
    "slug": "appwatchbot",
    "name": "AppWatchBot",
    "operator": "AppWatch",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "arachnid_shield_api",
    "slug": "arachnid-shield-api",
    "name": "Arachnid Shield API",
    "operator": "Canadian Centre for Child Protection",
    "kind": "AGENT",
    "category": "SECURITY",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": [
      "Arachnid Shield"
    ]
  },
  {
    "id": "archstudiobot",
    "slug": "archstudiobot",
    "name": "ArchStudioBot",
    "operator": "Alpa Design Lab LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "argandbot",
    "slug": "argandbot",
    "name": "ArgandBot",
    "operator": "Argand",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "argios_monitoring_bot",
    "slug": "argios-monitoring-bot",
    "name": "Argios Monitoring Bot",
    "operator": "IPS INTERNATIONNAL",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "argonmediaanalyzer_1_0",
    "slug": "argonmediaanalyzer-1-0",
    "name": "ArgonMediaAnalyzer/1.0",
    "operator": "Engramic",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "artsdata_crawler",
    "slug": "artsdata-crawler",
    "name": "Artsdata Crawler",
    "operator": "Culture Creates",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "artsdata-crawler"
    ]
  },
  {
    "id": "askseobot",
    "slug": "askseobot",
    "name": "AskSEOBot",
    "operator": "ASK SEO",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "askurl_bot",
    "slug": "askurl-bot",
    "name": "AskURL Bot",
    "operator": "Nurilab Inc.",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "assaybot",
    "slug": "assaybot",
    "name": "AssayBot",
    "operator": "Assay",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "asura",
    "slug": "asura",
    "name": "Asura",
    "operator": "davenicoll.com",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "asyntaibot",
    "slug": "asyntaibot",
    "name": "AsyntaiBot",
    "operator": "Asyntai",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "atticus",
    "slug": "atticus",
    "name": "Atticus",
    "operator": "Atticus Health",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "audd",
    "slug": "audd",
    "name": "AudD",
    "operator": "AudD, LLC",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "auditpro",
    "slug": "auditpro",
    "name": "AuditPro",
    "operator": "Shiloh Concept",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "auditshopbot",
    "slug": "auditshopbot",
    "name": "AuditShopBot",
    "operator": "AuditShop",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "authentive",
    "slug": "authentive",
    "name": "Authentive",
    "operator": "Authentive",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "automagic_labs_srp_auditor",
    "slug": "automagic-labs-srp-auditor",
    "name": "AutoMagic Labs SRP Auditor",
    "operator": "AutoMagic Labs",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "autopasha",
    "slug": "autopasha",
    "name": "AutoPasha",
    "operator": "AutoPasha",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "axionreader",
    "slug": "axionreader",
    "name": "AxionReader",
    "operator": "Axion Labs",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "axler",
    "slug": "axler",
    "name": "Axler",
    "operator": "Axler",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "banyanbot",
    "slug": "banyanbot",
    "name": "BanyanBot",
    "operator": "Banyan AI Technologies, LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "barefoot_style_catalog",
    "slug": "barefoot-style-catalog",
    "name": "barefoot-style-catalog",
    "operator": "barefoot.style",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "barefootbuyer_catalogsync",
    "slug": "barefootbuyer-catalogsync",
    "name": "BarefootBuyer CatalogSync",
    "operator": "BarefootBuyer",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "baselinebot",
    "slug": "baselinebot",
    "name": "BaselineBot",
    "operator": "Baseline",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "beanwiredbot",
    "slug": "beanwiredbot",
    "name": "BeanwiredBot",
    "operator": "Beanwired",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "belby",
    "slug": "belby",
    "name": "Belby",
    "operator": "Scalar Labs",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "bellezacheckbot",
    "slug": "bellezacheckbot",
    "name": "BellezaCheckBot",
    "operator": "BellezaCheck",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "benchbulletinbot",
    "slug": "benchbulletinbot",
    "name": "BenchBulletinBot",
    "operator": "Bench Bulletin",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "benchologycompetitorbot",
    "slug": "benchologycompetitorbot",
    "name": "BenchologyCompetitorBot",
    "operator": "Benchology",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "benzielivebot",
    "slug": "benzielivebot",
    "name": "BenzieLiveBot",
    "operator": "Benzie.Live",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "bestlevel",
    "slug": "bestlevel",
    "name": "BestLevel",
    "operator": "BestLevel",
    "kind": "AGENT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "bidsterbot",
    "slug": "bidsterbot",
    "name": "BidsterBot",
    "operator": "Bidster",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "bigbookprices_bot",
    "slug": "bigbookprices-bot",
    "name": "BigBookPrices Bot",
    "operator": "BigBookPrices",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "bikefuchsbot",
    "slug": "bikefuchsbot",
    "name": "BikefuchsBot",
    "operator": "Bikefuchs",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "biquobot",
    "slug": "biquobot",
    "name": "BiquoBot",
    "operator": "Biquo",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "birrabot",
    "slug": "birrabot",
    "name": "Birrabot",
    "operator": "Birrapedia",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "bisslbot",
    "slug": "bisslbot",
    "name": "bisslbot",
    "operator": "bissl",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "bixelbot",
    "slug": "bixelbot",
    "name": "BixelBot",
    "operator": "Bixel, Inc.",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "blasterbot",
    "slug": "blasterbot",
    "name": "BlasterBot",
    "operator": "BlasterBot",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "bodlensbot",
    "slug": "bodlensbot",
    "name": "BodlensBot",
    "operator": "LPX Digital Group LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "boostgeo_score_bot",
    "slug": "boostgeo-score-bot",
    "name": "BoostGeo Score Bot",
    "operator": "Lantora, LLC",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "borderlean_product_research",
    "slug": "borderlean-product-research",
    "name": "Borderlean Product Research",
    "operator": "Borderlean LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "botappetitbot",
    "slug": "botappetitbot",
    "name": "BotAppetitBot",
    "operator": "Milk Moon Studio",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "botbyebot_bs",
    "slug": "botbyebot-bs",
    "name": "BotByeBot-BS",
    "operator": "BotBye!",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "bothybot",
    "slug": "bothybot",
    "name": "BothyBot",
    "operator": "Highland",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "bowernewsbot",
    "slug": "bowernewsbot",
    "name": "BowerNewsBot",
    "operator": "Bower",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "brain_club_browser",
    "slug": "brain-club-browser",
    "name": "Brain Club Browser",
    "operator": "Brain Club",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "bridgingbot",
    "slug": "bridgingbot",
    "name": "BridgingBot",
    "operator": "Bridging",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "brief",
    "slug": "brief",
    "name": "Brief",
    "operator": "Tekodot Ltd",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "broadcom_web_isolation_proxy",
    "slug": "broadcom-web-isolation-proxy",
    "name": "Broadcom Web Isolation Proxy",
    "operator": "Broadcom",
    "kind": "AGENT",
    "category": "SECURITY",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "broadcom_web_isolation_proxy_ea",
    "slug": "broadcom-web-isolation-proxy-ea",
    "name": "Broadcom Web Isolation Proxy - EA",
    "operator": "Broadcom",
    "kind": "AGENT",
    "category": "SECURITY",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "broadcom_web_isolation_proxy_prod",
    "slug": "broadcom-web-isolation-proxy-prod",
    "name": "Broadcom Web Isolation Proxy - Prod",
    "operator": "Broadcom",
    "kind": "AGENT",
    "category": "SECURITY",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "browserbase",
    "slug": "browserbase",
    "name": "Browserbase",
    "operator": "Browserbase",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "brynson_compliance_bot",
    "slug": "brynson-compliance-bot",
    "name": "Brynson Compliance Bot",
    "operator": "Brynson",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": [
      "BrynsonComplianceBot"
    ]
  },
  {
    "id": "builtwith",
    "slug": "builtwith",
    "name": "BuiltWith",
    "operator": "BuiltWith",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "BuiltWith"
    ]
  },
  {
    "id": "bunbot",
    "slug": "bunbot",
    "name": "Bunbot",
    "operator": "Bun Network LLC",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "busybee_day",
    "slug": "busybee-day",
    "name": "BusyBee.Day",
    "operator": "BusyBee.Day",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "bytebriefbot",
    "slug": "bytebriefbot",
    "name": "ByteBriefBot",
    "operator": "ByteBrief",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "c99bot",
    "slug": "c99bot",
    "name": "C99Bot",
    "operator": "Channel99",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "capsulae",
    "slug": "capsulae",
    "name": "Capsulae",
    "operator": "Capsulae",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "caraone",
    "slug": "caraone",
    "name": "CaraOne",
    "operator": "Cara Technologies",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "careercornerbot",
    "slug": "careercornerbot",
    "name": "CareerCornerBot",
    "operator": "CareerCorner",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "carejobsnowbot",
    "slug": "carejobsnowbot",
    "name": "CareJobsNowBot",
    "operator": "CareJobs.Now (O-mega Enterprise, Inc.)",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "carspyinfo",
    "slug": "carspyinfo",
    "name": "CarSpyInfo",
    "operator": "CarSpy (carspy.co.nz)",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "cartai_agentic_commerce_as_a_service",
    "slug": "cartai-agentic-commerce-as-a-service",
    "name": "CartAI Agentic Commerce as a Service",
    "operator": "CartAI",
    "kind": "AGENT",
    "category": "COMMERCE",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "cazadorofertas",
    "slug": "cazadorofertas",
    "name": "CazadorOfertas",
    "operator": "J&L Ofertas",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "centry_advisorai",
    "slug": "centry-advisorai",
    "name": "Centry AdvisorAI",
    "operator": "Centry Cognitive Capital",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "cerebro",
    "slug": "cerebro",
    "name": "Cerebro",
    "operator": "Cerebro Technologies, Inc.",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "channel3bot",
    "slug": "channel3bot",
    "name": "Channel3Bot",
    "operator": "Channel3",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "channel3bot"
    ]
  },
  {
    "id": "chatgpt_agent",
    "slug": "chatgpt-agent",
    "name": "ChatGPT agent",
    "operator": "OpenAI",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "checkanysitebot",
    "slug": "checkanysitebot",
    "name": "CheckAnySiteBot",
    "operator": "CheckAnySite",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "churnzillaresearch",
    "slug": "churnzillaresearch",
    "name": "ChurnzillaResearch",
    "operator": "Churnzilla (High-Key Adventures LLC)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "circlininventorybot",
    "slug": "circlininventorybot",
    "name": "CirclinInventoryBot",
    "operator": "Circlin",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "citationratebot",
    "slug": "citationratebot",
    "name": "CitationRateBot",
    "operator": "CitationRate",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "citesurgeauditbot",
    "slug": "citesurgeauditbot",
    "name": "CiteSurgeAuditBot",
    "operator": "CiteSurge",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "citeworthbot",
    "slug": "citeworthbot",
    "name": "CiteWorthBot",
    "operator": "Caiged AI Limited",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "clapherebot",
    "slug": "clapherebot",
    "name": "ClapHereBot",
    "operator": "ClapHere Co., Ltd.",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "clawifibot",
    "slug": "clawifibot",
    "name": "ClawifiBot",
    "operator": "ReARC Labs",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "claz_org_search_bot",
    "slug": "claz-org-search-bot",
    "name": "Claz.org Search Bot",
    "operator": "Claz.org",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "clb_insight",
    "slug": "clb-insight",
    "name": "CLB Insight",
    "operator": "COLAB",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "cledara_saas_management_agent",
    "slug": "cledara-saas-management-agent",
    "name": "Cledara SaaS Management Agent",
    "operator": "Cledara",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "CledaraBot"
    ]
  },
  {
    "id": "clircymrubot",
    "slug": "clircymrubot",
    "name": "ClirCymruBot",
    "operator": "MWT Cymru",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "cloudbizagent",
    "slug": "cloudbizagent",
    "name": "CloudbizAgent",
    "operator": "Cloudbiz LLC",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "cloudflare_agent_readiness",
    "slug": "cloudflare-agent-readiness",
    "name": "Cloudflare Agent Readiness",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "Mozilla/5.0 (compatible; Cloudflare-AgentReadiness/1.0)"
    ]
  },
  {
    "id": "cloudflare_ai_search",
    "slug": "cloudflare-ai-search",
    "name": "AI Search",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "Cloudflare-AI-Search"
    ]
  },
  {
    "id": "cloudflare_browser_rendering",
    "slug": "cloudflare-browser-rendering",
    "name": "Cloudflare Browser Run",
    "operator": "Cloudflare",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "cloudflare_browser_rendering_crawler",
    "slug": "cloudflare-browser-rendering-crawler",
    "name": "Cloudflare Crawler",
    "operator": "Cloudflare",
    "kind": "AGENT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "CloudflareBrowserRenderingCrawler/1.0"
    ]
  },
  {
    "id": "cloudflare_browser_run_fedramp_high",
    "slug": "cloudflare-browser-run-fedramp-high",
    "name": "Cloudflare Browser Run (FedRAMP High)",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "cloudflare_crawler_fedramp_high",
    "slug": "cloudflare-crawler-fedramp-high",
    "name": "Cloudflare Crawler (FedRAMP High)",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "cloudflare_customerslo_prober",
    "slug": "cloudflare-customerslo-prober",
    "name": "Cloudflare CustomerSLO Prober (Staging)",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "CustomerSLO Prober"
    ]
  },
  {
    "id": "cloudflare_customerslo_prober_2",
    "slug": "cloudflare-customerslo-prober-2",
    "name": "Cloudflare CustomerSLO Prober",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "CustomerSLO Prober"
    ]
  },
  {
    "id": "cloudflare_radar_url_scanner",
    "slug": "cloudflare-radar-url-scanner",
    "name": "Cloudflare Radar URL Scanner",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "cloudflare_robots_api",
    "slug": "cloudflare-robots-api",
    "name": "Cloudflare Robots API",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "CloudflareRobotsAPI"
    ]
  },
  {
    "id": "cloudflare_web_scanner",
    "slug": "cloudflare-web-scanner",
    "name": "Cloudflare Web Scanner",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "CloudflareWebScanner"
    ]
  },
  {
    "id": "cloudsurf",
    "slug": "cloudsurf",
    "name": "Cloudsurf",
    "operator": "Shopify",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "cmbot",
    "slug": "cmbot",
    "name": "CMbot",
    "operator": "CM.com",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "codebot",
    "slug": "codebot",
    "name": "CodeBot",
    "operator": "CODE",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "codetoshipauditbot",
    "slug": "codetoshipauditbot",
    "name": "CodeToShipAuditBot",
    "operator": "Codetoship",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "coffeecatalogue",
    "slug": "coffeecatalogue",
    "name": "CoffeeCatalogue",
    "operator": "wanted.coffee",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "comentr_curator",
    "slug": "comentr-curator",
    "name": "comentr-curator",
    "operator": "Comentr",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "commercegeekbot",
    "slug": "commercegeekbot",
    "name": "CommerceGeekBot",
    "operator": "Commerce Geek",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "composal_verify",
    "slug": "composal-verify",
    "name": "Composal Verify",
    "operator": "Composal",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "condu_id_egress",
    "slug": "condu-id-egress",
    "name": "condu.id Egress",
    "operator": "xPro Web3",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "conquestbot",
    "slug": "conquestbot",
    "name": "ConquestBot",
    "operator": "Conquest Cars Canada Inc.",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "consentcheck",
    "slug": "consentcheck",
    "name": "ConsentCheck Bot",
    "operator": "ConsentCheck",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "consentcheck"
    ]
  },
  {
    "id": "consultorsinapxe",
    "slug": "consultorsinapxe",
    "name": "ConsultorSinapxe",
    "operator": "sinapxe.com",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "contentmonkbot",
    "slug": "contentmonkbot",
    "name": "ContentMonkBot",
    "operator": "ContentMonk",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "context7_crawler",
    "slug": "context7-crawler",
    "name": "Context7 Crawler",
    "operator": "Upstash",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "contrie",
    "slug": "contrie",
    "name": "Contrie",
    "operator": "Contrie",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "coolncampbot",
    "slug": "coolncampbot",
    "name": "CoolNCampBot",
    "operator": "Cool'n Camp",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "coralbay_intelligence",
    "slug": "coralbay-intelligence",
    "name": "CoralBay Intelligence",
    "operator": "CoralBay.UK",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "countloyal_audit_reader",
    "slug": "countloyal-audit-reader",
    "name": "Countloyal Audit Reader",
    "operator": "Countloyal",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "cra_traceview",
    "slug": "cra-traceview",
    "name": "CRA TraceView",
    "operator": "Charles River Associates",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "crawlcheck",
    "slug": "crawlcheck",
    "name": "CrawlCheck",
    "operator": "VSNARY",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "crawler_key",
    "slug": "crawler-key",
    "name": "Proximic Crawler Key",
    "operator": "Proximic (Comscore)",
    "kind": "BOT",
    "category": "ADVERTISING_AND_MARKETING",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "creativestyle_agentic_readiness_check",
    "slug": "creativestyle-agentic-readiness-check",
    "name": "creativestyle Agentic Readiness Check",
    "operator": "creativestyle",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "credscapebot",
    "slug": "credscapebot",
    "name": "CredScapeBot",
    "operator": "CredScape",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "crevio_agent",
    "slug": "crevio-agent",
    "name": "Crevio Agent",
    "operator": "Crevio",
    "kind": "AGENT",
    "category": "COMMERCE",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "cro_metrics_agent_readiness_test_agent",
    "slug": "cro-metrics-agent-readiness-test-agent",
    "name": "Cro Metrics Agent Readiness test agent",
    "operator": "Cro Metrics",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "crowbot",
    "slug": "crowbot",
    "name": "CrowBot",
    "operator": "Unit 203 Technologies Inc.",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "cur8bot",
    "slug": "cur8bot",
    "name": "Cur8Bot",
    "operator": "Untangle Software Limited",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "curlshot",
    "slug": "curlshot",
    "name": "CurlShot",
    "operator": "MEDIAPRONET SRL",
    "kind": "AGENT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "cybaa_bot",
    "slug": "cybaa-bot",
    "name": "Cybaa Bot",
    "operator": "Unknown",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "CybaaBot"
    ]
  },
  {
    "id": "cyvorebot",
    "slug": "cyvorebot",
    "name": "CyvoreBot",
    "operator": "Cyvore",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "d5s_agent",
    "slug": "d5s-agent",
    "name": "d5s Agent",
    "operator": "d5s",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "dahliaaddictbot",
    "slug": "dahliaaddictbot",
    "name": "DAHLIAaddictBot",
    "operator": "Sanditon Ventures LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "dailylaxdealsbot",
    "slug": "dailylaxdealsbot",
    "name": "DailyLaxDealsBot",
    "operator": "Ninth Story Labs",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "daisbot",
    "slug": "daisbot",
    "name": "DAISBot",
    "operator": "Dependable AI Solutions",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "daric_web_bot_auth",
    "slug": "daric-web-bot-auth",
    "name": "Daric Web Bot Auth",
    "operator": "Cloudflare Privacy Edge Team",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "daric2",
    "slug": "daric2",
    "name": "Daric2",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "daric3",
    "slug": "daric3",
    "name": "Daric3",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "daric4",
    "slug": "daric4",
    "name": "Daric4",
    "operator": "Cloudflare",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "dataedge",
    "slug": "dataedge",
    "name": "DataEdge",
    "operator": "Nexa Equity",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "datajarbot",
    "slug": "datajarbot",
    "name": "DatajarBot",
    "operator": "Datajar",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "dayposter",
    "slug": "dayposter",
    "name": "Dayposter",
    "operator": "Dayposter",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "dchub_monitor",
    "slug": "dchub-monitor",
    "name": "DCHub-Monitor",
    "operator": "DC Hub",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "dd_auditbot",
    "slug": "dd-auditbot",
    "name": "DD-AuditBot",
    "operator": "Digital Dominator",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "dealercitedaudit",
    "slug": "dealercitedaudit",
    "name": "DealerCitedAudit",
    "operator": "DealerCited",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "dealerdataone_crawler",
    "slug": "dealerdataone-crawler",
    "name": "DealerDataOne-Crawler",
    "operator": "Dealer Data One",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "dealerhandshakebot",
    "slug": "dealerhandshakebot",
    "name": "DealerHandshakeBot",
    "operator": "Dealer Handshake Inc.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "DealerHandshakeBot"
    ]
  },
  {
    "id": "deepsahelbot",
    "slug": "deepsahelbot",
    "name": "DeepSahelBot",
    "operator": "Deep Sahel",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "deepspiderbot",
    "slug": "deepspiderbot",
    "name": "DeepSpiderBot",
    "operator": "DeepSpider.ai",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "dentalpresence_audit_bot",
    "slug": "dentalpresence-audit-bot",
    "name": "DentalPresence Audit Bot",
    "operator": "DentalPresence",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": [
      "DentalPresenceAuditBot"
    ]
  },
  {
    "id": "desearchbot",
    "slug": "desearchbot",
    "name": "DesearchBot",
    "operator": "Desearch",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "devotebot",
    "slug": "devotebot",
    "name": "DevoteBot",
    "operator": "Devote Democracy",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "diapstash_price_tracking",
    "slug": "diapstash-price-tracking",
    "name": "DiapStash Price Tracking",
    "operator": "DStash Foundation",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "diastrabot",
    "slug": "diastrabot",
    "name": "DiastraBot",
    "operator": "Diastra LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "dibs",
    "slug": "dibs",
    "name": "Dibs",
    "operator": "Dibs",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "dinteligentbot",
    "slug": "dinteligentbot",
    "name": "DinteligentBot",
    "operator": "Dinteligent",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "directindexbot",
    "slug": "directindexbot",
    "name": "DirectIndexBot",
    "operator": "The Direct Index",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "directoriesbot",
    "slug": "directoriesbot",
    "name": "DirectoriesBot",
    "operator": "Prosvita",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "discophilebot",
    "slug": "discophilebot",
    "name": "DiscophileBot",
    "operator": "The Discophile",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "dnsnifferbot",
    "slug": "dnsnifferbot",
    "name": "DNSnifferBot",
    "operator": "DNSniffer",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "DNSnifferBot"
    ]
  },
  {
    "id": "docbeatbot",
    "slug": "docbeatbot",
    "name": "DocBeatBot",
    "operator": "DocBeat",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "drift_agent",
    "slug": "drift-agent",
    "name": "Drift Agent",
    "operator": "Drift Security",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "dropsignal",
    "slug": "dropsignal",
    "name": "Dropsignal",
    "operator": "Dropsignal",
    "kind": "AGENT",
    "category": "OTHER",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "drugcardbot",
    "slug": "drugcardbot",
    "name": "DrugCardBot",
    "operator": "DrugCard",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "DrugCardBot"
    ]
  },
  {
    "id": "duckassistbot",
    "slug": "duckassistbot",
    "name": "DuckAssistbot",
    "operator": "DuckDuckGo",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "DuckAssistBot"
    ]
  },
  {
    "id": "earlbear_scout",
    "slug": "earlbear-scout",
    "name": "EarlBear Scout",
    "operator": "EarlBear",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "earningsmadness",
    "slug": "earningsmadness",
    "name": "EarningsMadness",
    "operator": "EarningsMadness",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "earningstrackerbot",
    "slug": "earningstrackerbot",
    "name": "EarningsTrackerBot",
    "operator": "EarningsTracker",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "easyscan",
    "slug": "easyscan",
    "name": "EasyScan",
    "operator": "codire GmbH",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "EasyScan"
    ]
  },
  {
    "id": "ecom_bot",
    "slug": "ecom-bot",
    "name": "ecom-bot",
    "operator": "falto.net",
    "kind": "AGENT",
    "category": "ADVERTISING_AND_MARKETING",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "eduatlas",
    "slug": "eduatlas",
    "name": "EduAtlas",
    "operator": "Golding Education Ltd",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "efixbot",
    "slug": "efixbot",
    "name": "eFixBot",
    "operator": "Eavtor LLP",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "electoral_mx",
    "slug": "electoral-mx",
    "name": "electoral.mx",
    "operator": "electoral.mx",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "eleplan_errands",
    "slug": "eleplan-errands",
    "name": "Eleplan Errands",
    "operator": "Eleplan",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "emailsendcheck",
    "slug": "emailsendcheck",
    "name": "EmailSendCheck",
    "operator": "Ascend Online Media Limited",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "emonster_web_monitor",
    "slug": "emonster-web-monitor",
    "name": "eMonster Web Monitor",
    "operator": "eMonster Solutions",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "enfiladebot",
    "slug": "enfiladebot",
    "name": "EnfiladeBot",
    "operator": "Enfilade",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "enrollebot",
    "slug": "enrollebot",
    "name": "EnrolleBot",
    "operator": "Theory Nexus LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "enrutadiscovery",
    "slug": "enrutadiscovery",
    "name": "EnrutaDiscovery",
    "operator": "Enruta",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "enterramon_bots",
    "slug": "enterramon-bots",
    "name": "Enterramon Bots",
    "operator": "Enterrahost",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "enterraworkbot",
    "slug": "enterraworkbot",
    "name": "EnterraWorkBot",
    "operator": "Enterrahost",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "epochal_user",
    "slug": "epochal-user",
    "name": "Epochal-User",
    "operator": "epochal",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "errand",
    "slug": "errand",
    "name": "Errand",
    "operator": "James Bachmeier",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "etpsitespreview",
    "slug": "etpsitespreview",
    "name": "ETPSitesPreview",
    "operator": "ETP (Education Technology Professionals, LLC)",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "etrite_bot",
    "slug": "etrite-bot",
    "name": "etrite bot",
    "operator": "Etrite",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "even_entry_crawler",
    "slug": "even-entry-crawler",
    "name": "Even Entry crawler",
    "operator": "Even Entry",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "events_in_ba",
    "slug": "events-in-ba",
    "name": "events-in-ba",
    "operator": "Tomás Pietravallo",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "everyiowan_hydra",
    "slug": "everyiowan-hydra",
    "name": "EveryIowan-Hydra",
    "operator": "Theito Tech LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "everyweekbot",
    "slug": "everyweekbot",
    "name": "EveryWeekBot",
    "operator": "EveryWeek",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "ewmuseumbot",
    "slug": "ewmuseumbot",
    "name": "EWMuseumBot",
    "operator": "E-Wrestling Museum",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "exaconnect",
    "slug": "exaconnect",
    "name": "ExaConnect",
    "operator": "Exa",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "exasearchbot",
    "slug": "exasearchbot",
    "name": "ExaSearchBot",
    "operator": "Exa",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "exasearchbot_images",
    "slug": "exasearchbot-images",
    "name": "ExaSearchBot-Images",
    "operator": "Exa",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "exauser",
    "slug": "exauser",
    "name": "ExaUser",
    "operator": "Exa",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "exauser_images",
    "slug": "exauser-images",
    "name": "ExaUser-Images",
    "operator": "Exa",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "factcheckal",
    "slug": "factcheckal",
    "name": "FactcheckAL",
    "operator": "Factcheck.al",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "factfiefcapturebot",
    "slug": "factfiefcapturebot",
    "name": "FactFiefCaptureBot",
    "operator": "Fact Fief",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "factoryfoxbot",
    "slug": "factoryfoxbot",
    "name": "FactoryFoxBot",
    "operator": "getfactoryfox.com",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "faibot",
    "slug": "faibot",
    "name": "FaiBot",
    "operator": "Fai Ventures",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "familyrumpus",
    "slug": "familyrumpus",
    "name": "FamilyRumpus",
    "operator": "Kerfuffle Labs",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "fandorbot",
    "slug": "fandorbot",
    "name": "FandorBot",
    "operator": "Outworld Apps",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "farmetricabot",
    "slug": "farmetricabot",
    "name": "FarmetricaBot",
    "operator": "Farmetrica",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "fastah_goodbot",
    "slug": "fastah-goodbot",
    "name": "Fastah GoodBot",
    "operator": "Fastah Inc",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "feasabot",
    "slug": "feasabot",
    "name": "FeasaBot",
    "operator": "Feasa LLC",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "feedarabot",
    "slug": "feedarabot",
    "name": "FeedaraBot",
    "operator": "Feedara",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "fiablebot",
    "slug": "fiablebot",
    "name": "FiableBot",
    "operator": "DIGIZONE SARL (Fiable.tn)",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "fieldstatebot",
    "slug": "fieldstatebot",
    "name": "FieldstateBot",
    "operator": "Fieldstate (fieldstate.org)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "figgybot",
    "slug": "figgybot",
    "name": "FiggyBot",
    "operator": "Red Hot Media s.r.o.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "filamentradarpricebot",
    "slug": "filamentradarpricebot",
    "name": "FilamentRadarPriceBot",
    "operator": "FilamentRadar",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "filmarks_ec_importer",
    "slug": "filmarks-ec-importer",
    "name": "Filmarks-EC-Importer",
    "operator": "Tsumiki Inc.",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "filmradar",
    "slug": "filmradar",
    "name": "Filmradar",
    "operator": "jensingelse.nl",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "findagovjobbot",
    "slug": "findagovjobbot",
    "name": "FindAGovJobBot",
    "operator": "Xeot LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "findalinkbot",
    "slug": "findalinkbot",
    "name": "FindALinkBot",
    "operator": "Find A.link",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "findatahiringradar",
    "slug": "findatahiringradar",
    "name": "FinDataHiringRadar",
    "operator": "FinData Consulting",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "findmestockbot",
    "slug": "findmestockbot",
    "name": "FindMeStockBot",
    "operator": "FindMeStock",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "findwisebot",
    "slug": "findwisebot",
    "name": "FindwiseBot",
    "operator": "Findwise LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "firmlyai_bot",
    "slug": "firmlyai-bot",
    "name": "FirmlyAI Bot",
    "operator": "Firmly",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "fitsrailbot",
    "slug": "fitsrailbot",
    "name": "FitsRailBot",
    "operator": "FitsRail",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "fittedbot",
    "slug": "fittedbot",
    "name": "FittedBot",
    "operator": "Durima LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "flamio_scout",
    "slug": "flamio-scout",
    "name": "Flamio Scout",
    "operator": "Flamio",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "fleetregistry_agents",
    "slug": "fleetregistry-agents",
    "name": "FleetRegistry Agents",
    "operator": "FleetRegistry",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "flockwp",
    "slug": "flockwp",
    "name": "FlockWP",
    "operator": "FlockWP",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "FlockWP"
    ]
  },
  {
    "id": "flowpane",
    "slug": "flowpane",
    "name": "Flowpane",
    "operator": "Flowpane Ltd",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "Flowpane/1.0"
    ]
  },
  {
    "id": "flyingpress",
    "slug": "flyingpress",
    "name": "FlyingPress",
    "operator": "FlyingWeb LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "foodysee_pathfinder",
    "slug": "foodysee-pathfinder",
    "name": "foodysee-pathfinder",
    "operator": "CNetX GmbH",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "foregroundbot",
    "slug": "foregroundbot",
    "name": "ForegroundBot",
    "operator": "Foreground",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "forge",
    "slug": "forge",
    "name": "forge",
    "operator": "Everdata IA",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "fossickbot",
    "slug": "fossickbot",
    "name": "FossickBot",
    "operator": "DATAFREAK LTD",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "foureff",
    "slug": "foureff",
    "name": "foureff",
    "operator": "BITS - Benedikt IT Services e.U.",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "4f.at/crawler"
    ]
  },
  {
    "id": "fourishbot",
    "slug": "fourishbot",
    "name": "FourishBot",
    "operator": "HakuSoft",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "frederickfuse",
    "slug": "frederickfuse",
    "name": "FrederickFuse",
    "operator": "FrederickFuse",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "french_job_offers",
    "slug": "french-job-offers",
    "name": "french-job-offers",
    "operator": "French job offers",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "fuelmadebot",
    "slug": "fuelmadebot",
    "name": "FuelMadeBot",
    "operator": "FUEL MADE",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "functionize",
    "slug": "functionize",
    "name": "Functionize",
    "operator": "Functionize",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "fyndagent",
    "slug": "fyndagent",
    "name": "FyndAgent",
    "operator": "Fynd",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "galdrikbot",
    "slug": "galdrikbot",
    "name": "GaldrikBot",
    "operator": "Galdrik (galdrik.com)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "gallopingdigital_crawler",
    "slug": "gallopingdigital-crawler",
    "name": "GallopingDigital-Crawler",
    "operator": "Galloping Digital",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "gbtradarbot",
    "slug": "gbtradarbot",
    "name": "GBTradarBot",
    "operator": "Gdansk Bay Tech",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "geedoproductfinder",
    "slug": "geedoproductfinder",
    "name": "GeedoProductFinder",
    "operator": "Geedo SIA",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "geftbot",
    "slug": "geftbot",
    "name": "GEFTBot",
    "operator": "GEFT",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "gemmetricbot",
    "slug": "gemmetricbot",
    "name": "GemmetricBot",
    "operator": "Gemmetric LLC",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "GemmetricBot"
    ]
  },
  {
    "id": "genticone_gateway",
    "slug": "genticone-gateway",
    "name": "GenticOne Gateway",
    "operator": "GenticOne",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "genticone_scanner",
    "slug": "genticone-scanner",
    "name": "GenticOne Scanner",
    "operator": "GenticOne",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "ghostexplore",
    "slug": "ghostexplore",
    "name": "GhostExplore",
    "operator": "Ghost",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "GhostExplore"
    ]
  },
  {
    "id": "gifteasy",
    "slug": "gifteasy",
    "name": "GiftEasy",
    "operator": "Logicly Ltd",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "gist_ai_web_bot_auth",
    "slug": "gist-ai-web-bot-auth",
    "name": "ProRataInc",
    "operator": "ProRata.ai",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "ProRataInc"
    ]
  },
  {
    "id": "glancelotbot",
    "slug": "glancelotbot",
    "name": "GlancelotBot",
    "operator": "HUMAN Security",
    "kind": "BOT",
    "category": "ADVERTISING_AND_MARKETING",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "glopalbot",
    "slug": "glopalbot",
    "name": "GlopalBot",
    "operator": "Glopal",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "godlyhubbot",
    "slug": "godlyhubbot",
    "name": "GodlyHubBot",
    "operator": "GodlyHub",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "godobot",
    "slug": "godobot",
    "name": "GoDoBot",
    "operator": "Go Do, LLC (Utah, USA)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "goodforbotsbot",
    "slug": "goodforbotsbot",
    "name": "GoodForBotsBot",
    "operator": "Good for Bots",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "grandrankerbot",
    "slug": "grandrankerbot",
    "name": "GrandrankerBot",
    "operator": "Grandranker",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "graphinsightbot",
    "slug": "graphinsightbot",
    "name": "GraphInsightBot",
    "operator": "GraphInsight",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "grimlabot",
    "slug": "grimlabot",
    "name": "GrimlaBot",
    "operator": "Cloudier",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "grok_bot",
    "slug": "grok-bot",
    "name": "Grok Bot",
    "operator": "xAI",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "GrokAgent"
    ]
  },
  {
    "id": "grove",
    "slug": "grove",
    "name": "Grove",
    "operator": "IIS New Media Labs",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "growganicbot",
    "slug": "growganicbot",
    "name": "GrowGanicBot",
    "operator": "GrowGanic",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "gsc_wizard",
    "slug": "gsc-wizard",
    "name": "GSC Wizard",
    "operator": "GSC Wizard",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "gtmspy",
    "slug": "gtmspy",
    "name": "gtmspy",
    "operator": "gtmspy",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "gunpladealsbot",
    "slug": "gunpladealsbot",
    "name": "GunplaDealsBot",
    "operator": "gunpla.deals",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "guthbot",
    "slug": "guthbot",
    "name": "GuthBot",
    "operator": "Guth Labs",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "gydrbot",
    "slug": "gydrbot",
    "name": "GydrBot",
    "operator": "Gydr",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "haiku_searchbot",
    "slug": "haiku-searchbot",
    "name": "Haiku-SearchBot",
    "operator": "CLERK SAS",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "Haiku-SearchBot"
    ]
  },
  {
    "id": "hamletbot",
    "slug": "hamletbot",
    "name": "HamletBot",
    "operator": "Hamlet",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "hankbot",
    "slug": "hankbot",
    "name": "hankbot",
    "operator": "hank.parts",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "harkbot",
    "slug": "harkbot",
    "name": "HarkBot",
    "operator": "Hark",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "HarkBot"
    ]
  },
  {
    "id": "hatangbot",
    "slug": "hatangbot",
    "name": "HatangBot",
    "operator": "Ha Tang",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "havenbot",
    "slug": "havenbot",
    "name": "HavenBot",
    "operator": "Denis Galashevskii",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "healthcareersbot",
    "slug": "healthcareersbot",
    "name": "healthcareersbot",
    "operator": "Cleared Systems, LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "heavysearchbot",
    "slug": "heavysearchbot",
    "name": "HeavySearchBot",
    "operator": "HeavySearch",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "hecbot",
    "slug": "hecbot",
    "name": "hecBot",
    "operator": "Check Point Software Technologies Ltd.",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "hejresearchbot",
    "slug": "hejresearchbot",
    "name": "HejResearchBot",
    "operator": "Lila",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "helix",
    "slug": "helix",
    "name": "Helix",
    "operator": "Neurastack",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "hellojs_agent",
    "slug": "hellojs-agent",
    "name": "HelloJS Agent",
    "operator": "Huankui Chen",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "hemerolabbot",
    "slug": "hemerolabbot",
    "name": "HemerolabBot",
    "operator": "Hemerolab",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "henry_shopping_agent",
    "slug": "henry-shopping-agent",
    "name": "Henry Shopping Agent",
    "operator": "Henry Labs",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "hikashop_support_agent",
    "slug": "hikashop-support-agent",
    "name": "HikaShop Support Agent",
    "operator": "Hikari Software",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "hobbydex_crawler",
    "slug": "hobbydex-crawler",
    "name": "Hobbydex crawler",
    "operator": "Hobbydex",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "homininbot",
    "slug": "homininbot",
    "name": "HomininBot",
    "operator": "Hominin",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "hostingmebot",
    "slug": "hostingmebot",
    "name": "HostingMeBot",
    "operator": "HostingMe",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "hostnest_publisher",
    "slug": "hostnest-publisher",
    "name": "HostNest publisher",
    "operator": "HostNest",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "hostsherlock_crawler",
    "slug": "hostsherlock-crawler",
    "name": "HostSherlock-Crawler",
    "operator": "HostSherlock",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "howlopsmonitor",
    "slug": "howlopsmonitor",
    "name": "HowlOpsMonitor",
    "operator": "HowlOps",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "hrn_bot",
    "slug": "hrn-bot",
    "name": "hrn-bot",
    "operator": "Human Rights News",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "humansourcer_scraper",
    "slug": "humansourcer-scraper",
    "name": "HumanSourcer-Scraper",
    "operator": "HumanSourcer",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "hunter_logos",
    "slug": "hunter-logos",
    "name": "Hunter Logos",
    "operator": "Hunter Web Services, Inc",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "hyperbrowser",
    "slug": "hyperbrowser",
    "name": "Hyperbrowser",
    "operator": "Hyperbrowser",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "hyrercrm_competitorjobmonitor",
    "slug": "hyrercrm-competitorjobmonitor",
    "name": "HyrerCRM-CompetitorJobMonitor",
    "operator": "Hyrer",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "idea89_assistant",
    "slug": "idea89-assistant",
    "name": "idea89-assistant",
    "operator": "idea89",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "imonubot",
    "slug": "imonubot",
    "name": "ImonuBot",
    "operator": "Imonu",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "impactcindagent",
    "slug": "impactcindagent",
    "name": "ImpactCINDAgent",
    "operator": "Impact",
    "kind": "BOT",
    "category": "ADVERTISING_AND_MARKETING",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "inclusifybot",
    "slug": "inclusifybot",
    "name": "InclusifyBot",
    "operator": "Inclusify",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "indexrisebot",
    "slug": "indexrisebot",
    "name": "IndexRiseBot",
    "operator": "IndexRise",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "informujemebot",
    "slug": "informujemebot",
    "name": "InformujeMeBot",
    "operator": "BIC Brno spol. s r.o.",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "infranest_monitor",
    "slug": "infranest-monitor",
    "name": "InfraNest-Monitor",
    "operator": "InfraNest",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "inletsbot",
    "slug": "inletsbot",
    "name": "InletsBot",
    "operator": "InletsAI",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "innmonitorbot",
    "slug": "innmonitorbot",
    "name": "InnMonitorBot",
    "operator": "Demetrio Triglia",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "inovvo_site_classifier",
    "slug": "inovvo-site-classifier",
    "name": "Inovvo Site Classifier",
    "operator": "Inovvo, LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "inprocess_browser",
    "slug": "inprocess-browser",
    "name": "InProcess Browser",
    "operator": "InProcess",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "insajtsbot",
    "slug": "insajtsbot",
    "name": "InsajtsBot",
    "operator": "Insajts",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "inspimarkbot",
    "slug": "inspimarkbot",
    "name": "InspiMarkBot",
    "operator": "InspiMark LLC",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "instaclaw",
    "slug": "instaclaw",
    "name": "InstaClaw",
    "operator": "InstaClaw",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "instantaigurubot",
    "slug": "instantaigurubot",
    "name": "InstantAIGuruBot",
    "operator": "instantAIguru",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "interfere",
    "slug": "interfere",
    "name": "Interfere",
    "operator": "Interfere, Inc.",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "invinitedatabot",
    "slug": "invinitedatabot",
    "name": "InviniteDataBot",
    "operator": "Invinite GmbH",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "ironscout",
    "slug": "ironscout",
    "name": "IronScout",
    "operator": "IronScout",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "isittracking",
    "slug": "isittracking",
    "name": "IsItTracking",
    "operator": "Digital Bees Hive, MB",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "isonai_user",
    "slug": "isonai-user",
    "name": "IsonAI-User",
    "operator": "EPITHRE.",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "isonsearchbot",
    "slug": "isonsearchbot",
    "name": "IsonSearchBot",
    "operator": "EPITHRE.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "iwarchives_bot",
    "slug": "iwarchives-bot",
    "name": "IWArchives Bot",
    "operator": "IWArchives",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "iztok",
    "slug": "iztok",
    "name": "Iztok",
    "operator": "ZETA-RETICULI.AI INC.",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "jellybot",
    "slug": "jellybot",
    "name": "JellyBot",
    "operator": "Jelly",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "jina_reader",
    "slug": "jina-reader",
    "name": "Jina Reader",
    "operator": "Jina AI by Elastic",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "jittybot",
    "slug": "jittybot",
    "name": "JittyBot",
    "operator": "Get Complete LTD",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "jobbot",
    "slug": "jobbot",
    "name": "jobbot",
    "operator": "Jeremy M",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "jobluvo_apply_agent",
    "slug": "jobluvo-apply-agent",
    "name": "Jobluvo apply agent",
    "operator": "Jobluvo",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "jobseqbot",
    "slug": "jobseqbot",
    "name": "JobsEQBot",
    "operator": "Chmura Economics & Analytics",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "joinue_venue_sync",
    "slug": "joinue-venue-sync",
    "name": "joinue-venue-sync",
    "operator": "Joinue",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "joshternet_joshbot",
    "slug": "joshternet-joshbot",
    "name": "Joshternet-Joshbot",
    "operator": "Joshternet",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kalicartglobalbot",
    "slug": "kalicartglobalbot",
    "name": "KalicartGlobalBot",
    "operator": "KaliCart",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kamatabot",
    "slug": "kamatabot",
    "name": "KamataBot",
    "operator": "Kamata",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kargoentegrator",
    "slug": "kargoentegrator",
    "name": "KargoEntegrator",
    "operator": "GurmeHub",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "karsilastirmabot",
    "slug": "karsilastirmabot",
    "name": "KarsilastirmaBot",
    "operator": "karsilastirma.io",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kater",
    "slug": "kater",
    "name": "Kater",
    "operator": "kater",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "katlabot",
    "slug": "katlabot",
    "name": "KatlaBot",
    "operator": "Katla",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "kebo_guard",
    "slug": "kebo-guard",
    "name": "Kebo Guard",
    "operator": "Kebo Mods",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "keldannewscrawler",
    "slug": "keldannewscrawler",
    "name": "KeldanNewsCrawler",
    "operator": "Keldan ehf.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "KeldanNewsCrawler"
    ]
  },
  {
    "id": "kernel",
    "slug": "kernel",
    "name": "Kernel",
    "operator": "Kernel",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "kernel_search",
    "slug": "kernel-search",
    "name": "Kernel Search",
    "operator": "Kernel Technologies, Inc.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "KernelSearchBot"
    ]
  },
  {
    "id": "kiasupricebot",
    "slug": "kiasupricebot",
    "name": "KiasuPriceBot",
    "operator": "KiasuPrice",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kittenproxy",
    "slug": "kittenproxy",
    "name": "KittenProxy",
    "operator": "Vitaliy Vasylenko",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "klaviyoaibot",
    "slug": "klaviyoaibot",
    "name": "KlaviyoAIBot",
    "operator": "Klaviyo",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "klotibot",
    "slug": "klotibot",
    "name": "KlotiBot",
    "operator": "Kloti",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "knifepricecheckbot",
    "slug": "knifepricecheckbot",
    "name": "KnifePriceCheckBot",
    "operator": "KnifePriceCheck",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "knifewatcherbot",
    "slug": "knifewatcherbot",
    "name": "KnifeWatcherBot",
    "operator": "BoNimbus LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "known_agent",
    "slug": "known-agent",
    "name": "Known Agent",
    "operator": "Known Agents",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "Known Agent"
    ]
  },
  {
    "id": "komerza",
    "slug": "komerza",
    "name": "Komerza",
    "operator": "UAB Komerza",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "kongi",
    "slug": "kongi",
    "name": "Kongi",
    "operator": "Kongi",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kpikit",
    "slug": "kpikit",
    "name": "KPIKit",
    "operator": "KPIKIT",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "krasabot",
    "slug": "krasabot",
    "name": "KrasaBot",
    "operator": "krasa.one",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kulakbot",
    "slug": "kulakbot",
    "name": "KulakBot",
    "operator": "Kulak",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kulbybot",
    "slug": "kulbybot",
    "name": "KulbyBot",
    "operator": "Kulby",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "kylon_agent",
    "slug": "kylon-agent",
    "name": "Kylon Agent",
    "operator": "Pure Reason",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "kyxstartbot",
    "slug": "kyxstartbot",
    "name": "KyxstartBot",
    "operator": "KYXStart.Ai",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "l3r_research",
    "slug": "l3r-research",
    "name": "L3R-research",
    "operator": "l3r",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "lane_agent",
    "slug": "lane-agent",
    "name": "Lane Agent",
    "operator": "Lane",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "leasevelocitystudio",
    "slug": "leasevelocitystudio",
    "name": "LeaseVelocityStudio",
    "operator": "Lease Velocity LLC",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "leematulisagent",
    "slug": "leematulisagent",
    "name": "LeeMatulisAgent",
    "operator": "Lee Matulis",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "legisail",
    "slug": "legisail",
    "name": "Legisail",
    "operator": "Legisail",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "leslie_seta",
    "slug": "leslie-seta",
    "name": "Leslie (seta)",
    "operator": "seta",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "lesrezosbot",
    "slug": "lesrezosbot",
    "name": "LesRezosBot",
    "operator": "LesRézos",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "levies",
    "slug": "levies",
    "name": "Levies",
    "operator": "StayLevy",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "lexmount_browser",
    "slug": "lexmount-browser",
    "name": "Lexmount Browser",
    "operator": "Lexmount",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "lighthousemenubot",
    "slug": "lighthousemenubot",
    "name": "LighthouseMenuBot",
    "operator": "MenuAccess",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "lijstje_nl",
    "slug": "lijstje-nl",
    "name": "Lijstje.nl",
    "operator": "Digital Intelligence BV",
    "kind": "AGENT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "liniebot",
    "slug": "liniebot",
    "name": "LinieBot",
    "operator": "linie.design",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "link_cli",
    "slug": "link-cli",
    "name": "Link CLI",
    "operator": "Link",
    "kind": "AGENT",
    "category": "COMMERCE",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "linkoriabot",
    "slug": "linkoriabot",
    "name": "LinkoriaBot",
    "operator": "Linkoria.io",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "listgembot",
    "slug": "listgembot",
    "name": "ListGemBot",
    "operator": "ListGem",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "livetickrbot",
    "slug": "livetickrbot",
    "name": "LivetickrBot",
    "operator": "Livetickr",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "livetrendbot",
    "slug": "livetrendbot",
    "name": "LivetrendBot",
    "operator": "Livetrend",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "llmauditorbot",
    "slug": "llmauditorbot",
    "name": "LLMAuditorBot",
    "operator": "LLM Audit",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "loamierbot",
    "slug": "loamierbot",
    "name": "LoamierBot",
    "operator": "Loamier",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "local_minutes_vermont",
    "slug": "local-minutes-vermont",
    "name": "Local Minutes Vermont",
    "operator": "Unknown",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "localbeatbot",
    "slug": "localbeatbot",
    "name": "LocalBeatBot",
    "operator": "LocalBeat",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "localeventsbot",
    "slug": "localeventsbot",
    "name": "LocalEventsBot",
    "operator": "Local Events",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "lockleybot",
    "slug": "lockleybot",
    "name": "LockleyBot",
    "operator": "Lockley",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "lolavacancybot",
    "slug": "lolavacancybot",
    "name": "LolaVacancyBot",
    "operator": "Lola",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "lore_tennis_news_bot",
    "slug": "lore-tennis-news-bot",
    "name": "LORE Tennis news bot",
    "operator": "Marbir Digital",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "loudestbot",
    "slug": "loudestbot",
    "name": "LoudestBot",
    "operator": "Loudest",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "loudpixelbot",
    "slug": "loudpixelbot",
    "name": "LoudPixelBot",
    "operator": "LoudPixel",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "lumia",
    "slug": "lumia",
    "name": "Lumia",
    "operator": "Lumia Security",
    "kind": "AGENT",
    "category": "SECURITY",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "lycos",
    "slug": "lycos",
    "name": "Lycos",
    "operator": "Lycos.fr",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "machiniobot",
    "slug": "machiniobot",
    "name": "MachinioBot",
    "operator": "Machinio",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "macntrackbot",
    "slug": "macntrackbot",
    "name": "MacNTrackBot",
    "operator": "MacNTrack",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "magekwikscanner",
    "slug": "magekwikscanner",
    "name": "MagekwikScanner",
    "operator": "4KTechnologies Ltd",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "maiabot",
    "slug": "maiabot",
    "name": "MAIABot",
    "operator": "MAIA Analytics",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "manus_bot",
    "slug": "manus-bot",
    "name": "Manus Bot",
    "operator": "Manus",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "marge",
    "slug": "marge",
    "name": "Marge",
    "operator": "Bowman Consulting Group",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "marine_exchange_bot",
    "slug": "marine-exchange-bot",
    "name": "Marine Exchange Bot",
    "operator": "Marine Exchange",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "marker_io_scanner",
    "slug": "marker-io-scanner",
    "name": "Marker.io Scanner",
    "operator": "Marker.io",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "marketfaunabot",
    "slug": "marketfaunabot",
    "name": "MarketfaunaBot",
    "operator": "Marketfauna",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "marketpagecapture",
    "slug": "marketpagecapture",
    "name": "MarketPageCapture",
    "operator": "Myers Media Group",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "matsignalbot",
    "slug": "matsignalbot",
    "name": "MatSignalBot",
    "operator": "Jigg.AI",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "mazebolt_verified_bot_monitor",
    "slug": "mazebolt-verified-bot-monitor",
    "name": "Mazebolt Verified Bot Monitor",
    "operator": "Mazebolt",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "mdos_bot",
    "slug": "mdos-bot",
    "name": "mDOS Bot",
    "operator": "Mr Digital Ltd",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "mechaledgerbot",
    "slug": "mechaledgerbot",
    "name": "MechaLedgerBot",
    "operator": "MechaLedger",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "mediaboardbot",
    "slug": "mediaboardbot",
    "name": "mediaboardbot",
    "operator": "Mediaboard",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "mediaboardbot"
    ]
  },
  {
    "id": "mentubot",
    "slug": "mentubot",
    "name": "MentuBot",
    "operator": "Mentu",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "merafambot",
    "slug": "merafambot",
    "name": "MeraFamBot",
    "operator": "MeraFam",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "meridian_research",
    "slug": "meridian-research",
    "name": "Meridian-Research",
    "operator": "Validacy",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "mermail_site_analyzer",
    "slug": "mermail-site-analyzer",
    "name": "Mermail Site Analyzer",
    "operator": "Nudgen LLC",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "meta_externaltest",
    "slug": "meta-externaltest",
    "name": "Meta-ExternalTest",
    "operator": "Meta",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "meta-externaltest/1\\.1"
    ]
  },
  {
    "id": "metawatch",
    "slug": "metawatch",
    "name": "Metawatch",
    "operator": "IPTC (International Press Telecommunications Council)",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "microsoft_playwright_cloud_browsers_australiaeast",
    "slug": "microsoft-playwright-cloud-browsers-australiaeast",
    "name": "Microsoft Playwright Cloud Browsers (australiaeast)",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "microsoft_playwright_cloud_browsers_eastasia",
    "slug": "microsoft-playwright-cloud-browsers-eastasia",
    "name": "Microsoft Playwright Cloud Browsers (eastasia)",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "microsoft_playwright_cloud_browsers_eastus",
    "slug": "microsoft-playwright-cloud-browsers-eastus",
    "name": "Microsoft Playwright Cloud Browsers (eastus)",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "microsoft_playwright_cloud_browsers_japaneast",
    "slug": "microsoft-playwright-cloud-browsers-japaneast",
    "name": "Microsoft Playwright Cloud Browsers (japaneast)",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "microsoft_playwright_cloud_browsers_switzerlandnorth",
    "slug": "microsoft-playwright-cloud-browsers-switzerlandnorth",
    "name": "Microsoft Playwright Cloud Browsers (switzerlandnorth)",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "microsoft_playwright_cloud_browsers_westeurope",
    "slug": "microsoft-playwright-cloud-browsers-westeurope",
    "name": "Microsoft Playwright Cloud Browsers (westeurope)",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "microsoft_playwright_cloud_browsers_westus3",
    "slug": "microsoft-playwright-cloud-browsers-westus3",
    "name": "Microsoft Playwright Cloud Browsers (westus3)",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "middlenetwork_check",
    "slug": "middlenetwork-check",
    "name": "MiddleNetwork-Check",
    "operator": "Middle Enterprises Pty Ltd",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "middlenetwork_user",
    "slug": "middlenetwork-user",
    "name": "MiddleNetwork-User",
    "operator": "Middle Enterprises Pty Ltd",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "mightymouse_agent",
    "slug": "mightymouse-agent",
    "name": "MightyMouse Agent",
    "operator": "MightyMouse",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "miltenbot",
    "slug": "miltenbot",
    "name": "MiltenBot",
    "operator": "Milten",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "minipoucebot",
    "slug": "minipoucebot",
    "name": "MinipouceBot",
    "operator": "minipouce",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "mnemoxbot",
    "slug": "mnemoxbot",
    "name": "MnemoxBot",
    "operator": "Mnemox",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "modus",
    "slug": "modus",
    "name": "Modus",
    "operator": "Cadentic",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "momentumauditbot",
    "slug": "momentumauditbot",
    "name": "MomentumAuditBot",
    "operator": "Tall Momentum Limited",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "moodtwist_research_bot",
    "slug": "moodtwist-research-bot",
    "name": "Moodtwist Research Bot",
    "operator": "Moodtwist",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "morningscore_bot",
    "slug": "morningscore-bot",
    "name": "Morningscore Bot",
    "operator": "Morningscore",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "movesbot",
    "slug": "movesbot",
    "name": "MovesBot",
    "operator": "Moves Social Inc.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "mrpennyworthshopper",
    "slug": "mrpennyworthshopper",
    "name": "MrPennyworthShopper",
    "operator": "Zulven",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "mrscraper",
    "slug": "mrscraper",
    "name": "MrScraper",
    "operator": "MrScraper",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "muse",
    "slug": "muse",
    "name": "Muse",
    "operator": "Meta",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "my_pa_agent_bot",
    "slug": "my-pa-agent-bot",
    "name": "My PA Agent Bot",
    "operator": "My PA",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "mydomainrisk_scanner",
    "slug": "mydomainrisk-scanner",
    "name": "MyDomainRisk-Scanner",
    "operator": "Huro Data Technologies Ltd.",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "mymediaboostbot",
    "slug": "mymediaboostbot",
    "name": "MyMediaBoostBot",
    "operator": "Too Be Web Sàrl",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "myportabot",
    "slug": "myportabot",
    "name": "MyPortaBot",
    "operator": "MyPorta",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "mysites_guru",
    "slug": "mysites-guru",
    "name": "mySites.guru",
    "operator": "mySites.guru",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "narrativepublish",
    "slug": "narrativepublish",
    "name": "NarrativePublish",
    "operator": "Narrative",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "nauticbot",
    "slug": "nauticbot",
    "name": "NauticBot",
    "operator": "VeloceYachts",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "nava_labs_asp_dev",
    "slug": "nava-labs-asp-dev",
    "name": "Nava Labs ASP (Dev)",
    "operator": "Nava Labs",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "Nava/"
    ]
  },
  {
    "id": "nawaretbot",
    "slug": "nawaretbot",
    "name": "NawaretBot",
    "operator": "Nawaret",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "nbt_bot",
    "slug": "nbt-bot",
    "name": "NBT Bot",
    "operator": "MyStream Limited",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "ndpsearchbot",
    "slug": "ndpsearchbot",
    "name": "NDPSearchBot",
    "operator": "NDP Search",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "nekuda_payment_executor",
    "slug": "nekuda-payment-executor",
    "name": "Nekuda Payment Executor",
    "operator": "Nekuda",
    "kind": "AGENT",
    "category": "COMMERCE",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "nekuda_webmcp_discovery_bot",
    "slug": "nekuda-webmcp-discovery-bot",
    "name": "Nekuda WebMCP Discovery Bot",
    "operator": "Nekuda",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "neobuilt_site_checks",
    "slug": "neobuilt-site-checks",
    "name": "Neobuilt site checks",
    "operator": "Neobuilt",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "newshuntbot",
    "slug": "newshuntbot",
    "name": "NewsHuntBot",
    "operator": "NewsHunt",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "newsscout",
    "slug": "newsscout",
    "name": "NewsScout",
    "operator": "Zyxware Technologies",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "nexus_inclusion_bot",
    "slug": "nexus-inclusion-bot",
    "name": "Nexus Inclusion Bot",
    "operator": "Nexus Inclusion",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "neyebaktinbot",
    "slug": "neyebaktinbot",
    "name": "NeyeBaktinBot",
    "operator": "neyebaktin.com",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "nightrobot",
    "slug": "nightrobot",
    "name": "NightroBot",
    "operator": "Nightro",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "nippanagent",
    "slug": "nippanagent",
    "name": "NippanAgent",
    "operator": "nippan.org",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "noibu_accessibility_crawler",
    "slug": "noibu-accessibility-crawler",
    "name": "Noibu Accessibility Crawler",
    "operator": "Noibu",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "noibu_agent",
    "slug": "noibu-agent",
    "name": "Noibu Agent",
    "operator": "Noibu",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "noomzybot",
    "slug": "noomzybot",
    "name": "NoomzyBot",
    "operator": "Noomzy",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "nordaluxagenticcheck",
    "slug": "nordaluxagenticcheck",
    "name": "NordaluxAgenticCheck",
    "operator": "Nordalux",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "norgbot",
    "slug": "norgbot",
    "name": "NorgBot",
    "operator": "norg",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "nostra",
    "slug": "nostra",
    "name": "Nostra",
    "operator": "Nostra",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "novellum_ai_crawl",
    "slug": "novellum-ai-crawl",
    "name": "Novellum AI Crawl",
    "operator": "Novellum",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "Novellum"
    ]
  },
  {
    "id": "nudge",
    "slug": "nudge",
    "name": "Nudge",
    "operator": "Nudge",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "nwly_bot",
    "slug": "nwly-bot",
    "name": "Nwly Bot",
    "operator": "Mohamed Radwan",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "nwsppr",
    "slug": "nwsppr",
    "name": "nwsppr",
    "operator": "nwsppr",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "oav_io_inventory",
    "slug": "oav-io-inventory",
    "name": "OAV.io-Inventory",
    "operator": "OneAuctionView LLC (OAV.io)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "oav_io_user",
    "slug": "oav-io-user",
    "name": "OAV.io-User",
    "operator": "OneAuctionView LLC",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "objektobot",
    "slug": "objektobot",
    "name": "ObjektoBot",
    "operator": "R & R Solutions OÜ",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "octensearchbot",
    "slug": "octensearchbot",
    "name": "OctenSearchBot",
    "operator": "Octen",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "oddlybot",
    "slug": "oddlybot",
    "name": "OddlyBot",
    "operator": "oddly",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "odosano_bot",
    "slug": "odosano-bot",
    "name": "odosano-bot",
    "operator": "Odosano",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "oep_bandeau",
    "slug": "oep-bandeau",
    "name": "OEP-Bandeau",
    "operator": "Nezumi",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "ofertonatorbot",
    "slug": "ofertonatorbot",
    "name": "OfertonatorBot",
    "operator": "Ofertonator",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "okidokesbot",
    "slug": "okidokesbot",
    "name": "OkidokesBot",
    "operator": "Okidokes, Inc.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "olli",
    "slug": "olli",
    "name": "olli",
    "operator": "olli",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "one_leil_es",
    "slug": "one-leil-es",
    "name": "ONE Leilões",
    "operator": "ONE C&L",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "onticabot_2",
    "slug": "onticabot-2",
    "name": "OnticaBot",
    "operator": "Ontica Pty Ltd",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "OnticaBot"
    ]
  },
  {
    "id": "onvybebot",
    "slug": "onvybebot",
    "name": "OnVybeBot",
    "operator": "OnVybe, Inc.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "openapps_mcp_probe",
    "slug": "openapps-mcp-probe",
    "name": "OpenApps MCP probe",
    "operator": "OpenApps",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "openlybot",
    "slug": "openlybot",
    "name": "openlyBot",
    "operator": "Openly Said",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "openuptime",
    "slug": "openuptime",
    "name": "OpenUptime",
    "operator": "OpenUptime",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "openwaf_browsers",
    "slug": "openwaf-browsers",
    "name": "OpenWAF Browsers",
    "operator": "OpenWAF",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "operonresearch_feedreader",
    "slug": "operonresearch-feedreader",
    "name": "OperonResearch-FeedReader",
    "operator": "Operon Research",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "optinstack_bot",
    "slug": "optinstack-bot",
    "name": "OptinStack-Bot",
    "operator": "OptinStack",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "optsensbot",
    "slug": "optsensbot",
    "name": "OptSensBot",
    "operator": "OPTSENS DOO",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "orature",
    "slug": "orature",
    "name": "Orature",
    "operator": "Freespoke",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "organicos_crawler",
    "slug": "organicos-crawler",
    "name": "OrganicOS-Crawler",
    "operator": "OrganicOS",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "origami_agent",
    "slug": "origami-agent",
    "name": "Origami-Agent",
    "operator": "Worldstate Labs",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "osanobot",
    "slug": "osanobot",
    "name": "OsanoBot",
    "operator": "Osano, Inc.",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "osethbidreader",
    "slug": "osethbidreader",
    "name": "OsethBidReader",
    "operator": "Oseth",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "ostupilot",
    "slug": "ostupilot",
    "name": "ostupilot",
    "operator": "Ostupilot",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "otalessbot",
    "slug": "otalessbot",
    "name": "OtalessBot",
    "operator": "OTAless",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "ovkinosbot",
    "slug": "ovkinosbot",
    "name": "OVKinosBot",
    "operator": "OV Kinos",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pagecheck",
    "slug": "pagecheck",
    "name": "PageCheck",
    "operator": "PageCheck",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "paliturkabot",
    "slug": "paliturkabot",
    "name": "PaliturkaBot",
    "operator": "Paliturka",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "panachebot",
    "slug": "panachebot",
    "name": "PanacheBot",
    "operator": "Panache",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "PanacheBot"
    ]
  },
  {
    "id": "pantheon_purchase_agent",
    "slug": "pantheon-purchase-agent",
    "name": "Pantheon Purchase Agent",
    "operator": "Pantheon Intellect Inc.",
    "kind": "AGENT",
    "category": "COMMERCE",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "papersuitorbot",
    "slug": "papersuitorbot",
    "name": "PaperSuitorBot",
    "operator": "Direct Support / Website Managed",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "parkonautbot",
    "slug": "parkonautbot",
    "name": "ParkonautBot",
    "operator": "Parkonaut",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "partbot",
    "slug": "partbot",
    "name": "PartBot",
    "operator": "Blueperry Ltd",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "particlenewsbot",
    "slug": "particlenewsbot",
    "name": "ParticleNewsBot",
    "operator": "Unknown",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "partnerallybot",
    "slug": "partnerallybot",
    "name": "PartnerAllyBot",
    "operator": "PartnerAlly",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "patcherly_agent",
    "slug": "patcherly-agent",
    "name": "Patcherly Agent",
    "operator": "Patcherly",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "payhawk_invoice_fetching_bot",
    "slug": "payhawk-invoice-fetching-bot",
    "name": "Payhawk Invoice Fetching Agent",
    "operator": "Payhawk",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "paymemerchantbot",
    "slug": "paymemerchantbot",
    "name": "PayMeMerchantBot",
    "operator": "PayMe",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "paypal_verified_bot",
    "slug": "paypal-verified-bot",
    "name": "PayPal Presentment Crawler",
    "operator": "PayPal",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "payroll_bot",
    "slug": "payroll-bot",
    "name": "payroll-bot",
    "operator": "ADP",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "AdpResearchBot/"
    ]
  },
  {
    "id": "pb_integra_es",
    "slug": "pb-integra-es",
    "name": "PB Integrações",
    "operator": "Alegra Mundi Pty Ltd",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "peated",
    "slug": "peated",
    "name": "Peated",
    "operator": "Peated",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pegasuskya",
    "slug": "pegasuskya",
    "name": "PegasusKYA",
    "operator": "Pegasus Source LLC",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "perceivablebot",
    "slug": "perceivablebot",
    "name": "PerceivableBot",
    "operator": "Perceivable",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "percival",
    "slug": "percival",
    "name": "PERCIVAL",
    "operator": "RegAlytics",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "perfbeebot",
    "slug": "perfbeebot",
    "name": "PerfBeeBot",
    "operator": "PerfBee",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "peristylebot",
    "slug": "peristylebot",
    "name": "PeristyleBot",
    "operator": "Peristyle",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "permitspros_agent",
    "slug": "permitspros-agent",
    "name": "PermitsPros Agent",
    "operator": "PermitsPros Comm Inc",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "peruzebot",
    "slug": "peruzebot",
    "name": "PeruzeBot",
    "operator": "Peruze",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pfindbot",
    "slug": "pfindbot",
    "name": "pfindBot",
    "operator": "pfind.pro",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "phare_uptime",
    "slug": "phare-uptime",
    "name": "Phare Uptime",
    "operator": "Phare",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "phynitebot",
    "slug": "phynitebot",
    "name": "PhyniteBot",
    "operator": "Phynite Solutions, LLC.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "phynitemonitor",
    "slug": "phynitemonitor",
    "name": "PhyniteMonitor",
    "operator": "Phynite Solutions, LLC.",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "pickaudioradar",
    "slug": "pickaudioradar",
    "name": "PickAudioRadar",
    "operator": "PickAudio",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pingaroobot",
    "slug": "pingaroobot",
    "name": "PingarooBot",
    "operator": "Pingaroo",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "pingwise",
    "slug": "pingwise",
    "name": "PingWise",
    "operator": "Netlayer",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "pinlabrador",
    "slug": "pinlabrador",
    "name": "PinLabrador",
    "operator": "Pinlab UK",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pintroai",
    "slug": "pintroai",
    "name": "PintroAI",
    "operator": "PintroAI",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "pitulkbot",
    "slug": "pitulkbot",
    "name": "PituLKBot",
    "operator": "Raffles Online Platforms",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "placedatumbot",
    "slug": "placedatumbot",
    "name": "PlaceDatumBot",
    "operator": "PlaceDatum",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "placer_ai_crawler",
    "slug": "placer-ai-crawler",
    "name": "Placer.ai-Crawler",
    "operator": "Placer.ai",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "PlacerAI"
    ]
  },
  {
    "id": "plantherbrowser",
    "slug": "plantherbrowser",
    "name": "PlantherBrowser",
    "operator": "Planacea Ltd",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "platebreaker",
    "slug": "platebreaker",
    "name": "Platebreaker",
    "operator": "Platebreaker",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "Platebreaker"
    ]
  },
  {
    "id": "playpatrol",
    "slug": "playpatrol",
    "name": "Playpatrol",
    "operator": "CreateIT",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "Playpatrol"
    ]
  },
  {
    "id": "pleskenbot",
    "slug": "pleskenbot",
    "name": "PleskenBot",
    "operator": "Plesken",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "polyperchonfeedreader",
    "slug": "polyperchonfeedreader",
    "name": "PolyperchonFeedReader",
    "operator": "Polyperchon LLC",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "pontybot",
    "slug": "pontybot",
    "name": "PontyBot",
    "operator": "Ponty Technology AB",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "preciumbot",
    "slug": "preciumbot",
    "name": "PreciumBot",
    "operator": "Precium",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "preferlybot",
    "slug": "preferlybot",
    "name": "PreferlyBot",
    "operator": "Preferly",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "premiercodebot",
    "slug": "premiercodebot",
    "name": "PremierCodeBot",
    "operator": "Premier Code",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "pretalertbot",
    "slug": "pretalertbot",
    "name": "PretAlertBot",
    "operator": "PretAlert.ro",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pricey",
    "slug": "pricey",
    "name": "Pricey",
    "operator": "Wilico",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "primafontebot",
    "slug": "primafontebot",
    "name": "PrimafonteBot",
    "operator": "OBSIDIAAN TECH S.L",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "prninjabot",
    "slug": "prninjabot",
    "name": "PRNinjaBot",
    "operator": "PR Ninja",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "probie_navigator",
    "slug": "probie-navigator",
    "name": "Probie Navigator",
    "operator": "Probie",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "projectleadsverified",
    "slug": "projectleadsverified",
    "name": "ProjectLeadsVerified",
    "operator": "Project Leads",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "protagorasbot",
    "slug": "protagorasbot",
    "name": "ProtagorasBot",
    "operator": "Protagoras",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "proudsitecheck",
    "slug": "proudsitecheck",
    "name": "ProudSiteCheck",
    "operator": "ProudSite",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "ptoda_researchbot",
    "slug": "ptoda-researchbot",
    "name": "PTODA-ResearchBot",
    "operator": "Digital Dominator",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pubatlasbot",
    "slug": "pubatlasbot",
    "name": "PubAtlasBot",
    "operator": "PubAtlas",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pujcsiklasikubot",
    "slug": "pujcsiklasikubot",
    "name": "PujcsiklasikuBot",
    "operator": "pujcsiklasiku.cz",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pullsybrandbot",
    "slug": "pullsybrandbot",
    "name": "PullsyBrandBot",
    "operator": "Pullsy",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "pulso360_agent",
    "slug": "pulso360-agent",
    "name": "Pulso360 Agent",
    "operator": "Pulso360",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "purecar_flight_data_collector",
    "slug": "purecar-flight-data-collector",
    "name": "PureCar Flight Data Collector",
    "operator": "Pure Car Ltd",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "pureconsentbot",
    "slug": "pureconsentbot",
    "name": "PureConsentBot",
    "operator": "PureConsent",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "PureConsentBot"
    ]
  },
  {
    "id": "pww_bot",
    "slug": "pww-bot",
    "name": "pww-bot",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "pww_bot_platform_canary",
    "slug": "pww-bot-platform-canary",
    "name": "pww-bot-platform-canary",
    "operator": "Microsoft",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "pxke_algorand_news",
    "slug": "pxke-algorand-news",
    "name": "PXke Algorand News",
    "operator": "Self",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "qatechbot",
    "slug": "qatechbot",
    "name": "QAtechBot",
    "operator": "QA.tech",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "QATechBot"
    ]
  },
  {
    "id": "quartr_crawler",
    "slug": "quartr-crawler",
    "name": "Quartr Crawler",
    "operator": "Quartr",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "quicklyhiredbot",
    "slug": "quicklyhiredbot",
    "name": "QuicklyHiredBot",
    "operator": "QuicklyHired",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "qwicebot",
    "slug": "qwicebot",
    "name": "Qwicebot",
    "operator": "QWICE SAS",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "radar_just",
    "slug": "radar-just",
    "name": "Radar Just",
    "operator": "Radar Just",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "rainworx_webhook_relay",
    "slug": "rainworx-webhook-relay",
    "name": "RainWorx Webhook Relay",
    "operator": "RainWorx",
    "kind": "BOT",
    "category": "COMMERCE",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "rallyfoundevents",
    "slug": "rallyfoundevents",
    "name": "RallyFoundEvents",
    "operator": "Zach Asbury (Rally)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "rampifybot",
    "slug": "rampifybot",
    "name": "RampifyBot",
    "operator": "Rampify",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "rankauthoritybot",
    "slug": "rankauthoritybot",
    "name": "RankAuthorityBot",
    "operator": "RankAuthority",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "rankdebugbot",
    "slug": "rankdebugbot",
    "name": "RankDebugBot",
    "operator": "RankDebug",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "rankfield_user",
    "slug": "rankfield-user",
    "name": "Rankfield-User",
    "operator": "Rankfield",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "rankifybot",
    "slug": "rankifybot",
    "name": "RankifyBot",
    "operator": "Rankify LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "raptive_megacrawler",
    "slug": "raptive-megacrawler",
    "name": "Raptive Megacrawler",
    "operator": "Raptive",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "raptive_site_inspector",
    "slug": "raptive-site-inspector",
    "name": "Raptive Site Inspector",
    "operator": "Raptive",
    "kind": "AGENT",
    "category": "ADVERTISING_AND_MARKETING",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": [
      "RaptiveSiteInspector"
    ]
  },
  {
    "id": "ratingcoffeebot",
    "slug": "ratingcoffeebot",
    "name": "RatingCoffeeBot",
    "operator": "Rating Coffee",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "ratingsreference",
    "slug": "ratingsreference",
    "name": "RatingsReference",
    "operator": "HeyTC LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "raveetobot",
    "slug": "raveetobot",
    "name": "RaveetoBot",
    "operator": "Raveeto",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "rcjaz_inventory_synchronization_bot",
    "slug": "rcjaz-inventory-synchronization-bot",
    "name": "RCJAZ Inventory Synchronization Bot",
    "operator": "RCJAZ",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "real_schools_policy_advisor_bot",
    "slug": "real-schools-policy-advisor-bot",
    "name": "Real Schools Policy Advisor Bot",
    "operator": "Real Schools",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "recalcobot",
    "slug": "recalcobot",
    "name": "RecalcoBot",
    "operator": "Commute",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "recordslabsingestion",
    "slug": "recordslabsingestion",
    "name": "RecordsLabsIngestion",
    "operator": "Records Labs",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "redactus_proxy_service",
    "slug": "redactus-proxy-service",
    "name": "Redactus Proxy Service",
    "operator": "Redactus",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "redactus_web_classifier",
    "slug": "redactus-web-classifier",
    "name": "Redactus Web Classifier",
    "operator": "Redactus",
    "kind": "AGENT",
    "category": "SECURITY",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": [
      "RedactusWebClassifier"
    ]
  },
  {
    "id": "reddotdealsbot",
    "slug": "reddotdealsbot",
    "name": "RedDotDealsBot",
    "operator": "Red Dot Cosmetics",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "redirect_pizza_destination_monitor",
    "slug": "redirect-pizza-destination-monitor",
    "name": "redirect.pizza destination monitor",
    "operator": "Enflow B.V.",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "redirect.pizza"
    ]
  },
  {
    "id": "refreshlyaudit",
    "slug": "refreshlyaudit",
    "name": "RefreshlyAudit",
    "operator": "Refreshly",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "reglensscraper",
    "slug": "reglensscraper",
    "name": "RegLensScraper",
    "operator": "applicable.ai",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "relacehorizon",
    "slug": "relacehorizon",
    "name": "RelaceHorizon",
    "operator": "Relace",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "releases",
    "slug": "releases",
    "name": "Releases",
    "operator": "Build Internet",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "relevabot",
    "slug": "relevabot",
    "name": "RelevaBot",
    "operator": "Releva.ai",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "relvatobot",
    "slug": "relvatobot",
    "name": "RelvatoBot",
    "operator": "Relvato",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "remi",
    "slug": "remi",
    "name": "Remi",
    "operator": "Recharge",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "remode",
    "slug": "remode",
    "name": "Remode",
    "operator": "Remode",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "renopal",
    "slug": "renopal",
    "name": "Renopal",
    "operator": "RenoPal",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "repryntt_agent",
    "slug": "repryntt-agent",
    "name": "repryntt agent",
    "operator": "ai158z",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "retikle",
    "slug": "retikle",
    "name": "Retikle",
    "operator": "Retikle",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "rewearbot",
    "slug": "rewearbot",
    "name": "RewearBot",
    "operator": "Rewear",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "riggle",
    "slug": "riggle",
    "name": "Riggle",
    "operator": "Riggle",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "rightblogger",
    "slug": "rightblogger",
    "name": "RightBlogger",
    "operator": "RightBlogger",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "rigsoukbot",
    "slug": "rigsoukbot",
    "name": "RigSoukBot",
    "operator": "Syspeek SARLAU",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "riverbot",
    "slug": "riverbot",
    "name": "RiverBot",
    "operator": "River AI",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "robinbot",
    "slug": "robinbot",
    "name": "Robinbot",
    "operator": "Robin Education",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": [
      "Robinbot"
    ]
  },
  {
    "id": "roji",
    "slug": "roji",
    "name": "ROJI",
    "operator": "ROJI",
    "kind": "BOT",
    "category": "COMMERCE",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "roktcrawl",
    "slug": "roktcrawl",
    "name": "RoktCrawl",
    "operator": "Rokt",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "rollccbot",
    "slug": "rollccbot",
    "name": "rollccbot",
    "operator": "roll.cc",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "romybot",
    "slug": "romybot",
    "name": "RomyBot",
    "operator": "romy",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "roominate",
    "slug": "roominate",
    "name": "Roominate",
    "operator": "Roominate",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "rosterfilmbot",
    "slug": "rosterfilmbot",
    "name": "RosterFilmBot",
    "operator": "RosterFilm",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "rugela",
    "slug": "rugela",
    "name": "Rugela",
    "operator": "Three Tablets",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "ryebot",
    "slug": "ryebot",
    "name": "RyeBot",
    "operator": "Rye",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "sage_shopping_agent",
    "slug": "sage-shopping-agent",
    "name": "Sage Shopping Agent",
    "operator": "Sage",
    "kind": "BOT",
    "category": "COMMERCE",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "salmonberry",
    "slug": "salmonberry",
    "name": "Salmonberry",
    "operator": "Legislative Observer",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "sam_strategic_accreditation_manager",
    "slug": "sam-strategic-accreditation-manager",
    "name": "SAM (Strategic Accreditation Manager)",
    "operator": "Jaali",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "sanechoicecheckup",
    "slug": "sanechoicecheckup",
    "name": "SaneChoiceCheckup",
    "operator": "SaneChoice",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "sapidusbot",
    "slug": "sapidusbot",
    "name": "SapidusBot",
    "operator": "SapidusBot",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "scavobot",
    "slug": "scavobot",
    "name": "ScavoBot",
    "operator": "Scavo",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "ScavoBot"
    ]
  },
  {
    "id": "scientificadvisorbot",
    "slug": "scientificadvisorbot",
    "name": "ScientificAdvisorBot",
    "operator": "Scientific Advisor",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "scoopfeedbot",
    "slug": "scoopfeedbot",
    "name": "ScoopFeedBot",
    "operator": "Scoop Medya",
    "kind": "AGENT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "scoutsentinelbot",
    "slug": "scoutsentinelbot",
    "name": "ScoutSentinelBot",
    "operator": "ScoutSentinel",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "scoutybot",
    "slug": "scoutybot",
    "name": "ScoutyBot",
    "operator": "Scouty",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "scovantbot",
    "slug": "scovantbot",
    "name": "ScovantBot",
    "operator": "Scovant",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "scratchiehubbot",
    "slug": "scratchiehubbot",
    "name": "ScratchieHubBot",
    "operator": "ScratchieHub",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "searchsg_crawler",
    "slug": "searchsg-crawler",
    "name": "SearchSG Crawler",
    "operator": "Unknown",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "SearchSG"
    ]
  },
  {
    "id": "sebtechdevbot",
    "slug": "sebtechdevbot",
    "name": "SebTechDevBot",
    "operator": "SebTechDev",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "secai_agent",
    "slug": "secai-agent",
    "name": "SecAI-Agent",
    "operator": "Tech Steps LLC",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "secondsource",
    "slug": "secondsource",
    "name": "SecondSource",
    "operator": "Second Source",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "sendtillybot",
    "slug": "sendtillybot",
    "name": "SendTillyBot",
    "operator": "SendTilly",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "seoaiauditsbot",
    "slug": "seoaiauditsbot",
    "name": "SEOAIAuditsBot",
    "operator": "SEO AI Audits",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "seorcebot",
    "slug": "seorcebot",
    "name": "SeorceBot",
    "operator": "seorce",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "seoscorebot",
    "slug": "seoscorebot",
    "name": "seoscorebot",
    "operator": "seoscore",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "sepnia_conector",
    "slug": "sepnia-conector",
    "name": "SepnIA-Conector",
    "operator": "SepnIA",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "serenereader",
    "slug": "serenereader",
    "name": "SereneReader",
    "operator": "JonesLabs LLC",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "seymourbot",
    "slug": "seymourbot",
    "name": "SeymourBot",
    "operator": "see me please",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "shaveindexbot",
    "slug": "shaveindexbot",
    "name": "ShaveIndexBot",
    "operator": "ShaveIndex",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "shflbot",
    "slug": "shflbot",
    "name": "ShflBot",
    "operator": "Shfl",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "shieldmarc_uptime",
    "slug": "shieldmarc-uptime",
    "name": "Shieldmarc Uptime",
    "operator": "Shieldmarc",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "shopcheckbot",
    "slug": "shopcheckbot",
    "name": "ShopcheckBot",
    "operator": "Digitally Crafted",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "shopspotterbot",
    "slug": "shopspotterbot",
    "name": "ShopSpotterBot",
    "operator": "ShopSpotter",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "shotgeniusbot",
    "slug": "shotgeniusbot",
    "name": "ShotGeniusBot",
    "operator": "ShotGenius",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "shulgobot",
    "slug": "shulgobot",
    "name": "ShulGoBot",
    "operator": "ShulGo",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "silvestro",
    "slug": "silvestro",
    "name": "Silvestro",
    "operator": "Silverstream AI",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "sisy",
    "slug": "sisy",
    "name": "Sisy",
    "operator": "MIMIR TECH",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "site_qwality_monitor",
    "slug": "site-qwality-monitor",
    "name": "Site Qwality Monitor",
    "operator": "Site Qwality",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "sitemapwardenbot",
    "slug": "sitemapwardenbot",
    "name": "SitemapWardenBot",
    "operator": "Sitemap Warden",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "skeleton_key",
    "slug": "skeleton-key",
    "name": "Skeleton Key",
    "operator": "Skeleton Key",
    "kind": "BOT",
    "category": "OTHER",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "skyreader",
    "slug": "skyreader",
    "name": "Skyreader",
    "operator": "Skyreader",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "slopsearch",
    "slug": "slopsearch",
    "name": "slopsearch",
    "operator": "Christopher Albert",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "slopsearch"
    ]
  },
  {
    "id": "socallightsbot",
    "slug": "socallightsbot",
    "name": "SoCalLightsBot",
    "operator": "SoCal Lights (Forza-TEK)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "sogou_web_spider",
    "slug": "sogou-web-spider",
    "name": "Sogou web spider",
    "operator": "Sogou",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "soho_user",
    "slug": "soho-user",
    "name": "Soho-User",
    "operator": "District",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "sojournerbot",
    "slug": "sojournerbot",
    "name": "SojournerBot",
    "operator": "Interdiction Studios",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "solaranlagetippsbot",
    "slug": "solaranlagetippsbot",
    "name": "SolaranlageTippsBot",
    "operator": "solaranlage-tipps.de",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "soothbot",
    "slug": "soothbot",
    "name": "SoothBot",
    "operator": "Sooth",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "sourcedash",
    "slug": "sourcedash",
    "name": "sourcedash",
    "operator": "Source Dashboard",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "sourcedash"
    ]
  },
  {
    "id": "sozo_agent",
    "slug": "sozo-agent",
    "name": "Sozo Agent",
    "operator": "sozo",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "spacepatrolsearch",
    "slug": "spacepatrolsearch",
    "name": "SpacepatrolSearch",
    "operator": "Spacepatrol",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "spatula",
    "slug": "spatula",
    "name": "Spatula",
    "operator": "Accidentally Awesome Labs",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "spec27",
    "slug": "spec27",
    "name": "Spec27",
    "operator": "Safe Intelligence",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "specstream",
    "slug": "specstream",
    "name": "SpecStream",
    "operator": "SpecStream",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "spotify_personalized_podcasts",
    "slug": "spotify-personalized-podcasts",
    "name": "Spotify",
    "operator": "spotify",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "spread_link_preview",
    "slug": "spread-link-preview",
    "name": "Spread Link Preview",
    "operator": "Spread",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "sprojektsbot",
    "slug": "sprojektsbot",
    "name": "SProjektsBot",
    "operator": "SProjekts",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "spyglasses",
    "slug": "spyglasses",
    "name": "Spyglasses",
    "operator": "Spyglasses",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "SpyglassesBot"
    ]
  },
  {
    "id": "squishsignal",
    "slug": "squishsignal",
    "name": "SquishSignal",
    "operator": "SquishSignal",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "stackscopebot",
    "slug": "stackscopebot",
    "name": "StackScopeBot",
    "operator": "DATAFREAK LTD",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "standingwirepropertybot",
    "slug": "standingwirepropertybot",
    "name": "StandingwirePropertyBot",
    "operator": "StandingWire",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "stanimir",
    "slug": "stanimir",
    "name": "Stanimir",
    "operator": "Stanimir",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "stashlybot",
    "slug": "stashlybot",
    "name": "StashlyBot",
    "operator": "Stashly",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "stick_by_unlimited_golf",
    "slug": "stick-by-unlimited-golf",
    "name": "Stick by Unlimited Golf",
    "operator": "Unlimited Golf",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "storeprism",
    "slug": "storeprism",
    "name": "StorePrism",
    "operator": "StorePrism",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "storerouterbot",
    "slug": "storerouterbot",
    "name": "StoreRouterBot",
    "operator": "Octogen Systems, Inc.",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "streetfeedbot",
    "slug": "streetfeedbot",
    "name": "StreetFeedBot",
    "operator": "StreetFeed",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "strivve_automation",
    "slug": "strivve-automation",
    "name": "Strivve Automation",
    "operator": "Strivve",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "suggestapi_catalogbot",
    "slug": "suggestapi-catalogbot",
    "name": "SuggestAPI-CatalogBot",
    "operator": "SuggestAPI",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "supercarmenubot",
    "slug": "supercarmenubot",
    "name": "SupercarMenuBot",
    "operator": "SupercarMenu",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "supercurve_crawler",
    "slug": "supercurve-crawler",
    "name": "Supercurve-Crawler",
    "operator": "Supercurve",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "supergroup_user",
    "slug": "supergroup-user",
    "name": "Supergroup-user",
    "operator": "Super Nice Corp",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "supporthubbot",
    "slug": "supporthubbot",
    "name": "SupportHubBot",
    "operator": "TeleCetli Kft. (trading as Gridex AI / SupportHub)",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "suppsvergleich",
    "slug": "suppsvergleich",
    "name": "suppsvergleich",
    "operator": "Kaiserlich Solutions",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "sutramx_monitor",
    "slug": "sutramx-monitor",
    "name": "SutramX-Monitor",
    "operator": "SutramX",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "swappsybot",
    "slug": "swappsybot",
    "name": "SwappsyBot",
    "operator": "Swappsy",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "synapsmedia_marketbot",
    "slug": "synapsmedia-marketbot",
    "name": "SynapsMedia-MarketBot",
    "operator": "Triofan Software",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "synffbot",
    "slug": "synffbot",
    "name": "synffbot",
    "operator": "synff",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "syntoradatabot",
    "slug": "syntoradatabot",
    "name": "SyntoraDataBot",
    "operator": "Syntora Data",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "tabtenderbot",
    "slug": "tabtenderbot",
    "name": "TabTenderBot",
    "operator": "Tab Tender",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "tagwatchbot",
    "slug": "tagwatchbot",
    "name": "TagwatchBot.",
    "operator": "Grip Analytics",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "take_a_nap",
    "slug": "take-a-nap",
    "name": "Take a NAP",
    "operator": "Take a NAP",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "talos_by_luccabuilds",
    "slug": "talos-by-luccabuilds",
    "name": "Talos by LuccaBuilds",
    "operator": "LuccaBuilds",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "tcgcomparebot",
    "slug": "tcgcomparebot",
    "name": "TCGCompareBot",
    "operator": "TCGCompare Ltd",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "teardownbot",
    "slug": "teardownbot",
    "name": "TeardownBot",
    "operator": "Teardown",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "telintalebot",
    "slug": "telintalebot",
    "name": "TelintaleBot",
    "operator": "Telintale LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "teltech_ai_assistant",
    "slug": "teltech-ai-assistant",
    "name": "TelTech AI assistant",
    "operator": "TelTech",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "tenderfans_event_harvester",
    "slug": "tenderfans-event-harvester",
    "name": "TenderFans Event Harvester",
    "operator": "TenderFans LLC",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "teosetinvestbot",
    "slug": "teosetinvestbot",
    "name": "TeosetInvestBot",
    "operator": "Invest-Teoset",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "termsurebot",
    "slug": "termsurebot",
    "name": "TermSureBot",
    "operator": "Navanto Ltd",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "tersign_prober",
    "slug": "tersign-prober",
    "name": "Tersign-Prober",
    "operator": "Tersign",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "testoptim",
    "slug": "testoptim",
    "name": "TestOptim",
    "operator": "TestOptim",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "teteacarebot",
    "slug": "teteacarebot",
    "name": "TeteACareBot",
    "operator": "Tête-à-Care",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "therealdealbot",
    "slug": "therealdealbot",
    "name": "TheRealDealBot",
    "operator": "Real Deal Technologies (The Real Deal)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "therealregbot",
    "slug": "therealregbot",
    "name": "TheRealRegBot",
    "operator": "TheRealReg",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "thespreadbot",
    "slug": "thespreadbot",
    "name": "TheSpreadBot",
    "operator": "The Spread News",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "thicket",
    "slug": "thicket",
    "name": "thicket",
    "operator": "Readthicket.com",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "tidewatch",
    "slug": "tidewatch",
    "name": "tidewatch",
    "operator": "Orthogonal Otter UG (haftungsbeschränkt)",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "tiresias",
    "slug": "tiresias",
    "name": "Tiresias",
    "operator": "raibit",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "tjekr",
    "slug": "tjekr",
    "name": "Tjekr",
    "operator": "Tjekr",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "tklinkcheckbot",
    "slug": "tklinkcheckbot",
    "name": "TKLinkCheckBot",
    "operator": "Twelve Kites",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "tnothesiscrawler_3",
    "slug": "tnothesiscrawler-3",
    "name": "TNOThesisCrawler",
    "operator": "TNO",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "TNOThesisCrawler"
    ]
  },
  {
    "id": "togetherloopbot",
    "slug": "togetherloopbot",
    "name": "TogetherLoopBot",
    "operator": "POP World Media, LLC",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "tokenbelinfobot",
    "slug": "tokenbelinfobot",
    "name": "TokenBelInfoBot",
    "operator": "TokenBel",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "tokimekibot",
    "slug": "tokimekibot",
    "name": "TokimekiBot",
    "operator": "TOKIMEKI",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": [
      "Mozilla/5.0 (compatible; TokimekiBot/1.0; +https://bot.tokimeki.tech/)"
    ]
  },
  {
    "id": "toque",
    "slug": "toque",
    "name": "Toque",
    "operator": "CoffeeIndex",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "town_cryer",
    "slug": "town-cryer",
    "name": "Town Cryer",
    "operator": "BendWebs",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "trackplanner_feed",
    "slug": "trackplanner-feed",
    "name": "Trackplanner-Feed",
    "operator": "Trackplanner",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "trademongobot",
    "slug": "trademongobot",
    "name": "TradeMongoBot",
    "operator": "TradeMongo",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "trailweightsbot",
    "slug": "trailweightsbot",
    "name": "TrailWeightsBot",
    "operator": "TrailWeights",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "training_dental_bot",
    "slug": "training-dental-bot",
    "name": "training.dental-bot",
    "operator": "training.dental",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "treasurevault",
    "slug": "treasurevault",
    "name": "TreasureVault",
    "operator": "TreasureVault",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "triplec_gigguide",
    "slug": "triplec-gigguide",
    "name": "TripleC-GigGuide",
    "operator": "Triple C Radio Association",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "true_knife_xp_collector",
    "slug": "true-knife-xp-collector",
    "name": "True Knife XP Collector",
    "operator": "True Knife",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "trustedshops_ai_trust_audit_bot",
    "slug": "trustedshops-ai-trust-audit-bot",
    "name": "TrustedShops AI Trust Audit Bot",
    "operator": "trstd",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "trustlink_verificationagent",
    "slug": "trustlink-verificationagent",
    "name": "TrustLink-VerificationAgent",
    "operator": "Pearl Industry Network LLC",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "TrustLink-VerificationAgent"
    ]
  },
  {
    "id": "tulvezbot",
    "slug": "tulvezbot",
    "name": "TulvezBot",
    "operator": "Tulvez",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "twin",
    "slug": "twin",
    "name": "Twin",
    "operator": "Twin",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "twin_sandbox",
    "slug": "twin-sandbox",
    "name": "Twin Sandbox",
    "operator": "Twin",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "twinagent",
    "slug": "twinagent",
    "name": "TwinAgent",
    "operator": "Twin",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "TwinAgent"
    ]
  },
  {
    "id": "ucpcheckerbot",
    "slug": "ucpcheckerbot",
    "name": "UCPCheckerBot",
    "operator": "UCP Checker",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "ultron_collector",
    "slug": "ultron-collector",
    "name": "Ultron Collector",
    "operator": "Ultron Labs",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "ultron_monitor",
    "slug": "ultron-monitor",
    "name": "Ultron Monitor",
    "operator": "Ultron Labs",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "umbracocommunitybot",
    "slug": "umbracocommunitybot",
    "name": "UmbracoCommunityBot",
    "operator": "Umbraco",
    "kind": "BOT",
    "category": "FEED_FETCHER",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "uncanny_automator_mcp",
    "slug": "uncanny-automator-mcp",
    "name": "Uncanny Automator MCP",
    "operator": "Uncanny Owl",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "uncannyautomatorplatform",
    "slug": "uncannyautomatorplatform",
    "name": "UncannyAutomatorPlatform",
    "operator": "Uncanny Owl",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "unclench_ai",
    "slug": "unclench-ai",
    "name": "Unclench.ai",
    "operator": "Unclench.ai",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "unfragilebot",
    "slug": "unfragilebot",
    "name": "UnfragileBot",
    "operator": "Unfragile.ai",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "ungovr",
    "slug": "ungovr",
    "name": "UnGovr",
    "operator": "UnGovr.org",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "unrote_assist",
    "slug": "unrote-assist",
    "name": "Unrote Assist",
    "operator": "Unrote",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "upify",
    "slug": "upify",
    "name": "UPIFY",
    "operator": "UPIFY",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "uptimeobserver_bot",
    "slug": "uptimeobserver-bot",
    "name": "UptimeObserver Bot",
    "operator": "UptimeObserver",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "uptimo",
    "slug": "uptimo",
    "name": "Uptimo",
    "operator": "Uptimo-Monitor",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "urlertbot",
    "slug": "urlertbot",
    "name": "URLertBot",
    "operator": "URLert",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": [
      "URLertBot"
    ]
  },
  {
    "id": "usablenet_aqa_bot",
    "slug": "usablenet-aqa-bot",
    "name": "UsableNet AQA Bot",
    "operator": "Usablenet Inc.",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "usereconomicbot",
    "slug": "usereconomicbot",
    "name": "UserEconomicBot",
    "operator": "User Economics",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "utliobot",
    "slug": "utliobot",
    "name": "UtlioBot",
    "operator": "Loamier",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "utsolurbot",
    "slug": "utsolurbot",
    "name": "utsolurbot",
    "operator": "utsolur.is",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "vardia_agent",
    "slug": "vardia-agent",
    "name": "Vardia agent",
    "operator": "Vardia",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "vbase_agent",
    "slug": "vbase-agent",
    "name": "VBase Agent",
    "operator": "VBase",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "veillevalobat",
    "slug": "veillevalobat",
    "name": "VeilleValobat",
    "operator": "Ouidou",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "veritasetbot",
    "slug": "veritasetbot",
    "name": "VeritasetBot",
    "operator": "Veritaset",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "verticalebot",
    "slug": "verticalebot",
    "name": "VerticaleBot",
    "operator": "Verticale",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "verumecadobot",
    "slug": "verumecadobot",
    "name": "VerumecadoBot",
    "operator": "VERUMECADO.AI",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "viacatholica",
    "slug": "viacatholica",
    "name": "ViaCatholica",
    "operator": "BitCadence",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "vibekingbot",
    "slug": "vibekingbot",
    "name": "VibekingBot",
    "operator": "Vibeking",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "vibemap",
    "slug": "vibemap",
    "name": "Vibemap",
    "operator": "Vibemap",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "vidiumbot",
    "slug": "vidiumbot",
    "name": "VidiumBot",
    "operator": "Vidium",
    "kind": "BOT",
    "category": "ADVERTISING_AND_MARKETING",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "vierlessbot",
    "slug": "vierlessbot",
    "name": "VierlessBot",
    "operator": "VIERLESS GmbH",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "vigensa",
    "slug": "vigensa",
    "name": "Vigensa",
    "operator": "Vigensa",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "visually_io_shopify_editor",
    "slug": "visually-io-shopify-editor",
    "name": "Visually.io Shopify Editor",
    "operator": "Visually.io",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "vitalsentinel_bot",
    "slug": "vitalsentinel-bot",
    "name": "VitalSentinel Bot",
    "operator": "VitalSentinel",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "vo1searchbot",
    "slug": "vo1searchbot",
    "name": "VO1SearchBot",
    "operator": "VO1",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "vouch_by_hitpay",
    "slug": "vouch-by-hitpay",
    "name": "Vouch by HitPay",
    "operator": "HitPay Payment Solutions Inc",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "voxunobot",
    "slug": "voxunobot",
    "name": "VoxUnoBot",
    "operator": "VoxUno",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "vpshostreviewbot",
    "slug": "vpshostreviewbot",
    "name": "VPSHostReviewBot",
    "operator": "VPS Host Review",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "vreaudigitalbot",
    "slug": "vreaudigitalbot",
    "name": "VreauDigitalBot",
    "operator": "Beletage S.R.L.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "vreauflorariebot",
    "slug": "vreauflorariebot",
    "name": "VreauFlorarieBot",
    "operator": "SLIK INFORMATICA S.R.L.",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "vxbe_buddy",
    "slug": "vxbe-buddy",
    "name": "VXBE Buddy",
    "operator": "VXBE",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "wappalyzerbot",
    "slug": "wappalyzerbot",
    "name": "WappalyzerBot",
    "operator": "Wappalyzer",
    "kind": "AGENT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "watchforbot",
    "slug": "watchforbot",
    "name": "WatchForBot",
    "operator": "WatchFor",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "watchmyrivalsbot",
    "slug": "watchmyrivalsbot",
    "name": "WatchMyRivalsBot",
    "operator": "WatchMyRivals",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "wbdk_catalogue",
    "slug": "wbdk-catalogue",
    "name": "WBDK-catalogue",
    "operator": "What Boys Don't Know",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "webdetective",
    "slug": "webdetective",
    "name": "WebDetective",
    "operator": "daf",
    "kind": "BOT",
    "category": "SECURITY",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "webkernelai",
    "slug": "webkernelai",
    "name": "WebKernelAI",
    "operator": "WebKernelAI",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "webmasterdienstcheck",
    "slug": "webmasterdienstcheck",
    "name": "WebmasterdienstCheck",
    "operator": "Webmasterdienst",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "webmesh_agent",
    "slug": "webmesh-agent",
    "name": "Webmesh Agent",
    "operator": "Webmesh",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "webmesh_dns_doctor",
    "slug": "webmesh-dns-doctor",
    "name": "Webmesh DNS Doctor",
    "operator": "Webmesh",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "webmesh_seo_agent",
    "slug": "webmesh-seo-agent",
    "name": "Webmesh SEO Agent",
    "operator": "Webmesh",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "webobservationlab",
    "slug": "webobservationlab",
    "name": "WebObservationLab",
    "operator": "CardTraderLLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "wgrin_verify",
    "slug": "wgrin-verify",
    "name": "WGRIN-Verify",
    "operator": "wgrin.org",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "willow",
    "slug": "willow",
    "name": "Willow",
    "operator": "Willow Intelligence",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "windowsforum_ai",
    "slug": "windowsforum-ai",
    "name": "WindowsForum-AI",
    "operator": "WindowsForum.com",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "WindowsForum-AI"
    ]
  },
  {
    "id": "wiroreachbot",
    "slug": "wiroreachbot",
    "name": "WiroReachBot",
    "operator": "Wiro",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "wolfmoonbot",
    "slug": "wolfmoonbot",
    "name": "WolfmoonBot",
    "operator": "Slackbax Media",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "workana_site_review_crawler",
    "slug": "workana-site-review-crawler",
    "name": "Workana Site Review Crawler",
    "operator": "Workana",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "workhorsesitechecker",
    "slug": "workhorsesitechecker",
    "name": "WorkhorseSiteChecker",
    "operator": "Workhorse",
    "kind": "AGENT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "wotwpsitecheck",
    "slug": "wotwpsitecheck",
    "name": "WotWPSiteCheck",
    "operator": "WotWP",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "wp_foreman",
    "slug": "wp-foreman",
    "name": "WP Foreman",
    "operator": "WP Foreman",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  },
  {
    "id": "wpcentrifybot",
    "slug": "wpcentrifybot",
    "name": "WPCentrifyBot",
    "operator": "WPCentrify",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "wraptrackbot",
    "slug": "wraptrackbot",
    "name": "WraptrackBot",
    "operator": "wraptrack",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "wrenbot",
    "slug": "wrenbot",
    "name": "WrenBot",
    "operator": "Wren",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "wydtn",
    "slug": "wydtn",
    "name": "wydtn",
    "operator": "Larry Match LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "xray",
    "slug": "xray",
    "name": "Xray",
    "operator": "Dan Ryan",
    "kind": "BOT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": []
  },
  {
    "id": "yahoomailproxy_2",
    "slug": "yahoomailproxy-2",
    "name": "YahooMailProxy (WBA)",
    "operator": "Yahoo",
    "kind": "AGENT",
    "category": "PAGE_PREVIEW",
    "canonicalCategory": "link_preview",
    "userAgentPatterns": [
      "YahooMailProxy"
    ]
  },
  {
    "id": "ygs_group_falconer_scraper",
    "slug": "ygs-group-falconer-scraper",
    "name": "YGS Group Falconer Scraper",
    "operator": "Unknown",
    "kind": "BOT",
    "category": "AI_CRAWLER",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": [
      "ygs-scraper-bot"
    ]
  },
  {
    "id": "yigobot",
    "slug": "yigobot",
    "name": "YigoBot",
    "operator": "Yigo",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "yioopbot",
    "slug": "yioopbot",
    "name": "YioopBot",
    "operator": "Seekquarry LLC",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "youbot",
    "slug": "youbot",
    "name": "YouBot",
    "operator": "You.com",
    "kind": "BOT",
    "category": "SEARCH_ENGINE_CRAWLER",
    "canonicalCategory": "search_crawler",
    "userAgentPatterns": [
      "YouBot"
    ]
  },
  {
    "id": "zaltricchecker",
    "slug": "zaltricchecker",
    "name": "ZaltricChecker",
    "operator": "Zaltric",
    "kind": "AGENT",
    "category": "SEARCH_ENGINE_OPTIMIZATION",
    "canonicalCategory": "ai_agent",
    "userAgentPatterns": []
  },
  {
    "id": "zamenpricebot",
    "slug": "zamenpricebot",
    "name": "ZamenPriceBot",
    "operator": "Zamen",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "zetareticulicorpusbot",
    "slug": "zetareticulicorpusbot",
    "name": "ZetaReticuliCorpusBot",
    "operator": "ZETA-RETICULI.AI INC.",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "zia",
    "slug": "zia",
    "name": "ZIA",
    "operator": "Indeed",
    "kind": "BOT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": []
  },
  {
    "id": "zipchatbot",
    "slug": "zipchatbot",
    "name": "ZipchatBot",
    "operator": "Zipchat Inc",
    "kind": "AGENT",
    "category": "AI_ASSISTANT",
    "canonicalCategory": "ai_assistant",
    "userAgentPatterns": [
      "ZipchatBot"
    ]
  },
  {
    "id": "zuwadubot",
    "slug": "zuwadubot",
    "name": "ZuwaduBot",
    "operator": "Remiali",
    "kind": "BOT",
    "category": "ACADEMIC_RESEARCH",
    "canonicalCategory": "ai_crawler",
    "userAgentPatterns": []
  },
  {
    "id": "zvelo_bot",
    "slug": "zvelo-bot",
    "name": "Zvelo",
    "operator": "zvelo",
    "kind": "BOT",
    "category": "MONITORING_AND_ANALYTICS",
    "canonicalCategory": "autonomous_agent",
    "userAgentPatterns": []
  }
];
