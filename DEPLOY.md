# Going live

A working checklist, not legal advice. Files named `deploy/...` are in the `job-alert-server` repo.
Steps marked **(not tested)** were written but never run on a real server.

## 1. Decide and pay (only you)
Prices were checked on 27 December 2026. Look again before you buy. GST of 18% may be added.

| Need | Cheapest suitable choice | Price |
| --- | --- | --- |
| One server for everything, 2 GB, in India | DigitalOcean Bangalore or AWS Lightsail Mumbai | $12 a month each |
| Domain | A `.in` name | about Rs 600 to 900 a year; look at the renewal price, not the first year |
| HTTPS | Caddy with a free certificate | free |
| Copy of the backups in another place | Any private storage with a rule that deletes files after 14 days | check the price |

A 1 GB server is cheaper ($6 or $7), but Java and MySQL together are likely to run out of memory on it.

- [ ] Fill in `src/config/site.js`: legal name, email, postal address
- [ ] A lawyer checks `src/content/policies.js` and `PRIVACY_PLAN.md`; then set `policiesAreDraft` to `false`.
      If the notice changes in a way that matters, raise `privacyNoticeVersion`
- [ ] Decide who the admins are

## 2. Domain and DNS
At the domain seller, add three A records that point to the server's IP address: `@`, `www` and `api`.
The website and the API must share one domain (`example.in` and `api.example.in`), or the login cookie will not work.

## 3. Google sign-in
In Google Cloud Console, in the project with your client ID:
- [ ] Authorised JavaScript origins: `https://example.in`
- [ ] Consent screen: app name, support email, home page, `/privacy` and `/terms` links, and the domain verified
- [ ] Publish the app, or only test users can sign in

## 4. Server (not tested)
Ubuntu 24.04. Sign in with an SSH key, not a password.

```bash
sudo apt update && sudo apt upgrade
sudo apt install openjdk-21-jre-headless mysql-server gnupg unattended-upgrades
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
```

Install Caddy as its site explains: https://caddyserver.com/docs/install#debian-ubuntu-raspbian

Only ports 22, 80 and 443 are open. MySQL (3306) and the backend (4000) can be reached only from the server itself.

### Database
Run `sudo mysql`, and put your own long password in place of the words in quotes:

```sql
CREATE DATABASE job_alert CHARACTER SET utf8mb4;
CREATE USER 'job_alert_app'@'localhost' IDENTIFIED BY 'a long random password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES ON job_alert.* TO 'job_alert_app'@'localhost';
CREATE USER 'job_alert_backup'@'localhost' IDENTIFIED BY 'another long random password';
GRANT SELECT, SHOW VIEW, TRIGGER, LOCK TABLES ON job_alert.* TO 'job_alert_backup'@'localhost';
```

### Backend
On your computer, in `job-alert-server`: `.\mvnw.cmd package`. Copy `target/job-alert-server-0.0.1-SNAPSHOT.jar` and
the `deploy` folder to the server. Then on the server:

```bash
sudo useradd --system --shell /usr/sbin/nologin jobalert
sudo mkdir -p /opt/job-alert /var/www/job-alert
sudo cp job-alert-server-0.0.1-SNAPSHOT.jar /opt/job-alert/job-alert-server.jar
sudo install -m 600 deploy/production.env.example /etc/job-alert.env
sudo nano /etc/job-alert.env
sudo cp deploy/job-alert.service /etc/systemd/system/
sudo systemctl enable --now job-alert
curl http://127.0.0.1:4000/health
```

Keep the server log for one year: set `MaxRetentionSec=1year` in `/etc/systemd/journald.conf`, then run
`sudo systemctl restart systemd-journald`.

### Frontend
On your computer, make a file `.env.production.local` (git ignores it) with your real values:

```text
VITE_GOOGLE_CLIENT_ID=your client ID
VITE_API_URL=https://api.example.in
```

Run `npm run build` and copy everything inside `dist` to `/var/www/job-alert`.
Put your domain in `deploy/Caddyfile`, copy it to `/etc/caddy/Caddyfile` and run `sudo systemctl reload caddy`.

## 5. Backups
The scripts were tested on Windows with MySQL 8.0: the restored tables were identical. Test them again on the server.

- [ ] Make `/root/backup-login.cnf` (mode 600) with a `[client]` line, `user=job_alert_backup` and `password="..."`
- [ ] Make the key: `sudo sh -c 'umask 077; openssl rand -base64 32 > /root/backup-key.txt'`.
      Keep a copy of it away from the server. Without it no backup can be opened
- [ ] Copy the scripts: `sudo install -m 700 deploy/backup.sh deploy/restore.sh /opt/job-alert/`
- [ ] Run it every night with `sudo crontab -e`:
      `30 2 * * * DB_LOGIN_FILE=/root/backup-login.cnf BACKUP_KEY_FILE=/root/backup-key.txt /opt/job-alert/backup.sh job_alert /var/backups/job-alert`
- [ ] Copy the encrypted files to another place each day. Delete them there after 14 days too, because the notice says so
- [ ] Restore one backup into a new empty database as MySQL root, and compare. Repeat every few months

## 6. Check after going live
- [ ] Sign in with a real Google account, on a phone and a computer
- [ ] Refresh `/jobs`, `/privacy` and an address that does not exist
- [ ] `https://api.example.in/swagger-ui.html` gives 404, and `http://` addresses change to `https://`
- [ ] A student account cannot open `/admin`
- [ ] Sign out, download your data, withdraw consent and delete a test account
- [ ] From another computer, ports 3306 and 4000 do not answer
- [ ] Look at the server log for personal data: `sudo journalctl -u job-alert`

## Updating later
Make a backup first. Copy the new jar and restart: `sudo systemctl restart job-alert`. Database changes run by themselves.

## Before alerts start (a later release)
Privacy notice and consent boxes again, email (SPF, DKIM, DMARC, unsubscribe), WhatsApp (Meta verification, templates, STOP).

## Free start: Render and TiDB Cloud
For up to about 100 students. The backend sleeps after 15 minutes without visitors, so the first visit is slow.
- [ ] Push the backend and frontend to GitHub
- [ ] TiDB Cloud: create a free Starter instance. In its SQL editor run `SET GLOBAL tidb_enable_check_constraint = ON;`
- [ ] Render: new Web Service from the backend repo. Language Docker, region Singapore, plan Free, health check `/health`
- [ ] Render: add the settings listed in `deploy/render.env.example` of the backend repo
- [ ] Render: new Static Site from this repo. Build `npm install && npm run build`, folder `dist`
- [ ] Static Site settings: `VITE_API_URL=https://api.growgaon.com` and `VITE_GOOGLE_CLIENT_ID`
- [ ] Static Site: add a rewrite from `/*` to `/index.html`
- [ ] Custom domains: `growgaon.com` for the Static Site, `api.growgaon.com` for the backend
- [ ] Google: add `https://growgaon.com` to the authorised JavaScript origins
- [ ] Check that the backend sees each visitor's own address, or all students share one sign-in limit
- [ ] Backups: the free database keeps one daily backup for 1 day. Before real students join, plan your own encrypted
      backup and check that the privacy notice is still true
