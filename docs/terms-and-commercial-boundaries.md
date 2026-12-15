# QMS terms and commercial boundaries

Reviewed against the QMS Terms of Use dated 19 October 2026. This is an operational risk note, not legal advice.

## Relevant provisions

- Section 1 says separate written agreements may apply to commercial client contracts, grants, token distributions and incentive programmes.
- Section 2 restricts access through bots, scripts or other automated/non-human means except where QMS expressly permits it.
- Section 6 prohibits using QMS services or website content to build a competing product, or to advertise/sell goods or services, without written consent.
- Section 7 reserves QMS marks and logos and requires prior written consent for their use. Feedback is non-confidential and rights are assigned to QMS without compensation.

## Practical controls

1. Keep ChainAssure independently branded. Do not use QMS logos or make the product appear official or endorsed.
2. Use the published node bundle and developer interfaces only within their published licences and permitted use. Do not copy proprietary site design, marketing content or code.
3. Do not run further automated requests against the QMS public RPC until QMS confirms in writing that the specific bounded request pattern is permitted. The live public-RPC script and optional cross-provider comparison are gated by `QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true`; the manual GitHub workflow also requires the matching repository variable.
4. Local-node verification uses localhost and does not contact the public QMS RPC. Do not confuse that with permission to automate public service access.
5. Before publicly marketing or selling a QMS-specific service, ask QMS for written confirmation that the proposed independent integration and commercial engagement are permitted under its terms.
6. Submit a Builder Program application only as a factual application. Do not attach proprietary implementation details or assume application materials are confidential; QMS's feedback clause is broad.
7. Put scope, compensation, IP ownership/licensing, confidentiality, acceptance, payment dates and permission to use QMS marks/references in a separate signed agreement.
8. Do not treat testnet tokens, Quanta points, potential airdrops or future token allocations as compensation.

## Outreach policy

The first contact is a permission and routing request, not a bug report, feature suggestion, code contribution or sales advertisement. Share only already-public repository/evidence links. Do not send the detailed paid pilot proposal until written permission and an appropriate commercial contact are confirmed.

Official terms: https://docs.qms.finance/terms-of-use/
