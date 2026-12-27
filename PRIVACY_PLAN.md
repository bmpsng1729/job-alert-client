# Privacy plan

For the people who run the website. A draft, not legal advice: ask a lawyer to check it.

## How long we keep data
| Data | Kept until |
| --- | --- |
| Account, profile, consents, applied marks | The student deletes the account |
| Profile and applied marks after consent is withdrawn | Deleted at once |
| New account of someone who turns out to be under 18 | Deleted at once |
| Encrypted backups | 14 days, then deleted by `backup.sh` |
| Admin audit log (`audit_logs`) | At least 1 year. It holds no student names or IDs |
| Server log | 1 year. The app does not write student data to it |

- After you restore a backup, delete again every account that was deleted after that backup was made. Requests by email
  must therefore be written down (date and account ID only) for 14 days. An account deleted on the website leaves no such
  note, so the restored copy can hold it. Tell the lawyer about this.
- Nothing deletes unused accounts yet. Decide on a rule, such as "after 3 years without a sign-in".

## Answering a request or complaint
1. Reply only to the email address of the account. If it came from another address, ask the person to write from the right one.
2. Do what they ask, or say why not. Finish within 90 days.
3. Nomination: keep the email in a private folder of the contact mailbox. Delete it when the account is deleted.

## If data leaks, is lost or is changed by someone who should not
Example: a stolen admin account, a leaked backup with its key, or a stranger on the server.

**First hour**
1. Write down the time and what you saw. Do not delete logs.
2. Stop it: remove the email from `ADMIN_EMAILS`, change `JWT_SECRET` (this signs everyone out), change the database
   password, and restart. If needed, stop the site with `sudo systemctl stop job-alert`.
3. Save a copy of the server log and `audit_logs`.

**Without delay**
4. Work out whose data and which data is affected.
5. Tell each affected person by email in plain words: what happened, when, what it may mean for them, what we have done,
   what they can do, and who to contact.
6. Tell the Data Protection Board of India: what happened, when, where and how big it is.

**Within 72 hours**
7. Send the Board the detailed report: cause, what was done, who did it if known, how we stop it happening again, and that
   the people were told.
8. Check whether CERT-In must also be told. Its time limit is much shorter (6 hours for listed incidents), so check this
   in the first hour.

Before launch, fill in: who decides, their phone number, and the lawyer's contact.

The time limits come from a summary of the DPDP Rules 2025, not from our own reading of the full official text. Check them
in the [official Rules](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf).
