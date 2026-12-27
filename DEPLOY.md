# Before you deploy

## In this repo
- [ ] Fill in `src/config/site.js` (name, email, address)
- [ ] Have the policy text in `src/content/policies.js` reviewed, then set `policiesAreDraft` to false
- [ ] Keep the privacy notice true: only promise what the backend actually does
- [ ] Set `ADMIN_EMAILS` on the backend to the real admins only
- [ ] Remove or clearly keep labelled the sample posts on the home page

## Backend features the privacy notice relies on
- [ ] Store each consent with its notice version and time
- [ ] Withdraw consent, export data and delete account
- [ ] 18+ check from date of birth
- [ ] HTTPS, restricted admin access, audit logs, encrypted backups
- [ ] A written plan for reporting a data breach

## Hosting
- [ ] Buy a domain and turn on HTTPS
- [ ] Send all paths to `index.html`, or refreshing `/privacy` will show a 404
- [ ] Keep secrets in environment variables, never in the frontend or git

## Outside services
- [ ] Google: verify the domain, add home page, privacy and terms links to the OAuth consent screen
- [ ] Meta: business verification, separate WhatsApp number, approved templates, STOP handling
- [ ] Email: SPF, DKIM, DMARC and an unsubscribe link

This is a working checklist, not legal advice. DPDP main duties start around 13 May 2027; check the current position.
