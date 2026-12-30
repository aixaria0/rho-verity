// Verified hosted evidence; generated from durable runtime receipts.
export const RUNTIME_COMPARISON = {
  "schema": "rho-verity/runtime-comparison/v1",
  "scope": "plain-rholang-common-subset",
  "corpusSha256": "2b51a88d6631256c4643017f2ae7287199ceec98e6dfcd1c0c7f1254a456ac35",
  "provenance": [
    {
      "engine": "rholo",
      "repository": "rhovision-org/rholo",
      "revision": "54bcb4c041f63dd7fbd5042de56acbf610bf3f8d",
      "binarySha256": "3a47f361ce7a753b9fb7491ff336ab98cdf9543a9323baf746be8f79e07a43f7"
    },
    {
      "engine": "f1r3fly",
      "repository": "F1R3FLY-io/f1r3node-rust",
      "revision": "49961f44dcf23d65d7510c17d9fd5e75ffbfa149",
      "binarySha256": "fb70fa9a66cb18cb4d1d059a633fff4d7f55bdbe3b45d53db4b8fae78eb1cb8b"
    }
  ],
  "boundary": "closed plain-Rholang stdout controls only; no guarded extension, state-root, cost-equivalence, or network claim",
  "rows": [
    {
      "id": "stdout-control",
      "programSha256": "934e90df7d2d10dc0a9f18b0380cf28994fb921660aff442640a723fa4d72225",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_STDOUT_CONTROL_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_STDOUT_CONTROL_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "literal-true",
      "programSha256": "20b9ababc9465a10a262d3fdc3b0d5f545625c14979b6eaced37a936fd5e7263",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LITERAL_TRUE_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LITERAL_TRUE_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "literal-false",
      "programSha256": "f433c31420440fd9e970871096bcc63bf6e98849a94b2c192748e55b82c2af9e",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LITERAL_FALSE_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LITERAL_FALSE_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "integer-equality",
      "programSha256": "a02e326feaec3d8b6478313fa2a5f8d8d77c028c11b29dc7d93a3acc12e8a591",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_INTEGER_EQUALITY_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_INTEGER_EQUALITY_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "integer-inequality",
      "programSha256": "3c6302fa5a9c22c3037889d736875866a2f663ae53f78bfdd3547f0b59102efd",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_INTEGER_INEQUALITY_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_INTEGER_INEQUALITY_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "list-concat",
      "programSha256": "2f72365f7406c3985ef12e3a4698f8e14a921c69f3aef3f96b45837248649de1",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LIST_CONCAT_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LIST_CONCAT_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "list-order",
      "programSha256": "91ce1960bd1f25368ade7ba96e045c7ce4df815c3f0f6eaab8c8d7aa24389bfb",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LIST_ORDER_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LIST_ORDER_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "list-length",
      "programSha256": "bd0906d423393839f5de4a9526ac26f9cfd92e705c5f05dc3fabf9ab75693abe",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LIST_LENGTH_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_LIST_LENGTH_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "set-member-present",
      "programSha256": "b66834b674c0c98cee1ff3dedd712ec47ad4df6ccd34f47935e4f1fd1a153afa",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_SET_MEMBER_PRESENT_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_SET_MEMBER_PRESENT_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "set-member-absent",
      "programSha256": "d612852bd833cf2a569dd70c9e0215e6760eee445c517e5b0ef6fe3e3020a2e3",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_SET_MEMBER_ABSENT_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_SET_MEMBER_ABSENT_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "capture-equal",
      "programSha256": "139035af564eda5882c7f14ca2c628987460909848725144548322ab6867ae87",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_CAPTURE_EQUAL_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_CAPTURE_EQUAL_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    },
    {
      "id": "capture-unequal",
      "programSha256": "c1d87fe5334ae5b04097b096c43cd8fa7a57d3c5fb56d2ee9c6ec60bc83433d7",
      "results": {
        "rholo": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_CAPTURE_UNEQUAL_PASS"
          ]
        },
        "f1r3fly": {
          "kind": "observed-pass",
          "reason": "exact-markers-and-normal-completion",
          "markers": [
            "RV_CAPTURE_UNEQUAL_PASS"
          ]
        }
      },
      "comparison": {
        "kind": "observed-agreement",
        "reason": "same-scoped-marker-disposition"
      }
    }
  ],
  "summary": {
    "observed-agreement": 12,
    "observed-difference": 0,
    "inconclusive": 0,
    "not-comparable": 0
  }
};
export const RUNTIME_RUN = {
  "url": "https://github.com/aixaria0/rho-verity/actions/runs/52651807371",
  "headSha": "a8ba82558f94158cf6e074202d3a72f5871da4ec",
  "jobs": {
    "rholo": "https://github.com/aixaria0/rho-verity/actions/runs/52651807371/job/162938624024",
    "f1r3fly": "https://github.com/aixaria0/rho-verity/actions/runs/52651807371/job/162938623771"
  },
  "targetManifestSha256": "f6d0419d8849d460cdb59eec3b430e60f2401a03975a118b1b14b223dcd947f7",
  "corpusSha256": "2b51a88d6631256c4643017f2ae7287199ceec98e6dfcd1c0c7f1254a456ac35"
};
