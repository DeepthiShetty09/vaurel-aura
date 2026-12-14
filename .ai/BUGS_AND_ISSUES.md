# BUGS_AND_ISSUES.md — VAUREL AURA

## Active Observations
| ID | Area | Description | Severity | Status |
| :--- | :--- | :--- | :--- | :--- |
| ENV-001 | Local Environment | `git` CLI is not in Windows PowerShell `PATH` on this machine (needed for later GitHub push). | Low | Open |
| DB-001 | Supabase Execution | `database_setup.sql` has NOT been executed against Supabase yet; the user will run it manually in the Supabase SQL Editor (`okobbexrrbthsqlnughv`) and bootstrap the `super_admin` user. | Info | Pending Manual Action |

## Resolved Issues
- Removed earlier prototype storefront/staff/razorpay files that referenced pre-normalization column names, re-aligning 100% of `/admin` queries with the consolidated 13-section `database_setup.sql`.
