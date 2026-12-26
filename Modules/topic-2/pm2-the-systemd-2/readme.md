# PM2, Nginx, and systemd — Complete Commands & Reference

## Table of Contents

1. [The Big Picture](#the-big-picture)
2. [PM2 — Node.js Process Manager](#pm2--nodejs-process-manager)
3. [Nginx — Reverse Proxy and Web Server](#nginx--reverse-proxy-and-web-server)
4. [systemd — Linux Service Manager](#systemd--linux-service-manager)
5. [How They Work Together](#how-they-work-together)
6. [PM2 vs. systemd: Which Should You Use?](#pm2-vs-systemd-which-should-you-use)
7. [Combined Workflow: Full Deployment](#combined-workflow-full-deployment)
8. [Verification and Troubleshooting](#verification-and-troubleshooting)
9. [Quick Reference Card](#quick-reference-card)
10. [Uninstall / Cleanup](#uninstall--cleanup)
11. [Further Reading](#further-reading)

---

## The Big Picture

A typical production Node.js deployment has three layers:

| Layer                          | Tool               | Responsibility                                                  |
| ------------------------------ | ------------------ | --------------------------------------------------------------- |
| **Process management**         | PM2 **or** systemd | Keep the Node.js process alive, restart on crash, start on boot |
| **Reverse proxy / HTTP entry** | Nginx              | Terminate SSL, serve static files, forward requests to Node.js  |
| **System service integration** | systemd            | Manage Nginx and (often) PM2 as system services                 |

**Key idea:** PM2 and systemd are **alternatives** for keeping your Node.js process running. Nginx sits **in front of** whichever process manager you choose. systemd is the Linux init system that manages Nginx itself and can also manage PM2.

---

## PM2 — Node.js Process Manager

### What is PM2

PM2 is a daemon process manager for Node.js. It keeps apps alive, restarts on crash, supports cluster mode, and manages logs.

### Installation

```bash
npm install pm2@latest -g
pm2 --version
```

### Start and Stop

```bash
pm2 start app.js                     # Start an app
pm2 start app.js --name "naim-app"   # Start with a readable name
pm2 start app.js -i max              # Cluster mode (all cores)
pm2 start app.js -i 4                # Cluster mode (4 instances)
pm2 start ecosystem.config.js        # Start from ecosystem file
pm2 start ecosystem.config.js --env production   # Production env
pm2 start bashscript.sh              # Start shell script
pm2 start python-app.py --watch      # Python with file watching
pm2 start app.py --interpreter python3   # Custom interpreter

pm2 stop app_name                    # Stop an app
pm2 stop all                         # Stop all apps
pm2 stop 0                           # Stop by process id

pm2 restart app_name                 # Restart an app
pm2 restart all                      # Restart all apps

pm2 reload app_name                  # Zero-downtime reload (cluster)
pm2 reload all                       # Reload all apps

pm2 delete app_name                  # Stop + remove from list
pm2 delete all                       # Delete all apps
pm2 delete 0                         # Delete by process id
```

### Listing and Monitoring

```bash
pm2 list                             # List all processes
pm2 ls                               # Alias for list
pm2 status                           # Status view
pm2 monit                            # Terminal dashboard (CPU/memory)
pm2 show app_name                    # Detailed info about one app
pm2 show 0                           # Detailed info by id
```

### Logs

```bash
pm2 logs                             # Stream all logs
pm2 logs naim-app                    # Stream logs for one app
pm2 logs --lines 200                 # Show last N lines
pm2 logs --err                       # Show only error logs
pm2 logs --out                       # Show only output logs
pm2 logs --raw                       # Show log file paths
pm2 flush                            # Empty all log files
pm2 flush naim-app                   # Empty logs for one app
```

### Log Rotation

```bash
pm2 install pm2-logrotate            # Install log rotation module
pm2 set pm2-logrotate:max_size 10M   # Set rotation size
pm2 set pm2-logrotate:retain 7       # Set retained file count
pm2 set pm2-logrotate:compress true  # Enable compression
pm2 set pm2-logrotate:rotateInterval '0 0 * * *'   # Cron interval
```

### Startup and Environment

```bash
pm2 startup                          # Generate startup script (no sudo)
pm2 startup systemd                  # Force systemd platform
pm2 startup --dry-run                # Dry run
pm2 save                             # Save current process list
pm2 resurrect                        # Restore saved process list
pm2 unstartup                        # Remove startup script
pm2 ecosystem                        # Generate ecosystem.config.js
pm2 ecosystem --ts                   # Generate in TypeScript format
pm2 start app.js --env production    # Start with env
NODE_ENV=production pm2 start app.js # Inline env variable
```

### Maintenance

```bash
pm2 update                           # Update PM2 to latest
pm2 kill                             # Kill PM2 daemon (all processes die)
pm2 reset app_name                   # Reset process counters
pm2 reset all                        # Reset all process counters
```

---

## Nginx — Reverse Proxy and Web Server

### What is Nginx

Nginx is a web server and reverse proxy. It terminates SSL, serves static files, and forwards requests to Node.js.

### Installation

```bash
sudo apt update && sudo apt install nginx              # Debian/Ubuntu
sudo yum install epel-release && sudo yum install nginx  # RHEL/CentOS
sudo dnf install nginx                                 # Fedora
nginx -v                                               # Verify version
```

### Testing and Applying Configuration

```bash
sudo nginx -t                        # Test configuration syntax
sudo nginx -T                        # Test + show config path
sudo nginx -T | less                 # View full configuration
sudo systemctl reload nginx          # Graceful reload (no downtime)
sudo systemctl restart nginx         # Full restart
```

### Service Management

```bash
sudo systemctl start nginx           # Start
sudo systemctl stop nginx            # Stop
sudo systemctl restart nginx         # Full restart
sudo systemctl reload nginx          # Graceful reload
sudo systemctl status nginx          # Check status
sudo systemctl enable nginx          # Enable at boot
sudo systemctl disable nginx         # Disable at boot
sudo systemctl is-enabled nginx      # Check if enabled
sudo systemctl is-active nginx       # Check if active
```

### Site Management (Debian/Ubuntu)

```bash
sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/   # Enable
sudo rm /etc/nginx/sites-enabled/myapp                                  # Disable
sudo nginx -t && sudo systemctl reload nginx                            # Apply
```

### Configuration File Locations

```bash
/etc/nginx/nginx.conf                 # Main configuration file
/etc/nginx/sites-available/           # Site configs (Debian/Ubuntu)
/etc/nginx/sites-enabled/             # Enabled sites (Debian/Ubuntu)
/etc/nginx/conf.d/                    # Site configs (RHEL/CentOS/Fedora)
/var/www/html/                        # Default web root
/var/log/nginx/access.log             # Access log
/var/log/nginx/error.log              # Error log
```

### Reverse Proxy Config Example

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### Upstream Block Example

```nginx
upstream nodejs_app {
    server 127.0.0.1:3001;
    keepalive 64;
}

server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://nodejs_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

### SSL with Certbot (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx                    # Install Certbot
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com      # Obtain cert
sudo certbot renew                                                # Renew
sudo certbot renew --dry-run                                      # Test renewal
sudo systemctl list-timers | grep certbot                         # Check auto-renew
```

### Logs

```bash
sudo tail -f /var/log/nginx/access.log    # Follow access log
sudo tail -f /var/log/nginx/error.log     # Follow error log
sudo logrotate -f /etc/logrotate.d/nginx  # Rotate logs manually
```

---

## systemd — Linux Service Manager

### What is systemd

systemd is the Linux init system. It starts services at boot, supervises them, and manages logs via journald.

### Service Management

```bash
sudo systemctl start service_name       # Start
sudo systemctl stop service_name        # Stop
sudo systemctl restart service_name     # Restart
sudo systemctl reload service_name      # Graceful reload
systemctl status service_name           # Check status
sudo systemctl enable service_name      # Enable at boot
sudo systemctl disable service_name     # Disable at boot
systemctl is-enabled service_name       # Check if enabled
systemctl is-active service_name        # Check if active
systemctl is-failed service_name        # Check if failed
systemctl show service_name             # Show all properties
sudo systemctl mask service_name        # Mask (prevent starting)
sudo systemctl unmask service_name      # Unmask
```

### Unit Files

```bash
sudo systemctl daemon-reload            # Reload unit files
systemctl list-units                    # List all units
systemctl list-units --type=service     # List service units
systemctl list-units --failed           # List failed units
systemctl list-unit-files               # List all unit files
systemctl list-unit-files | grep naim   # Filter unit files
systemctl cat service_name              # Show unit file contents
sudo systemctl edit service_name        # Create override
sudo systemctl edit --full service_name # Edit full unit file
systemctl show -p FragmentPath service_name   # Show unit file path
```

### journalctl Logs

```bash
journalctl -u service_name                    # Logs for a service
journalctl -u service_name -f                 # Follow logs
journalctl -u service_name -n 100             # Last 100 lines
journalctl -u service_name --since "10 minutes ago"
journalctl -u service_name --since "2024-01-01 00:00:00"
journalctl -u service_name --until "2024-01-02 00:00:00"
journalctl -u service_name --since "1 hour ago" --until "now"
journalctl -u service_name -p err             # Only errors
journalctl -u service_name -b                 # From this boot
journalctl -u service_name -b -1              # From previous boot
journalctl -p err -b                          # All errors this boot
journalctl -f                                 # Follow all logs
journalctl --disk-usage                       # Journal disk usage
sudo journalctl --vacuum-time=7d              # Clean logs older than 7 days
sudo journalctl --vacuum-size=100M            # Clean logs larger than 100MB
```

### Node.js Service Unit File

```ini
[Unit]
Description=My Node.js App
After=network.target

[Service]
Type=simple
User=nodeuser
WorkingDirectory=/opt/naim-app
ExecStart=/usr/bin/node /opt/naim-app/server.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

### Creating a Node.js systemd Service

```bash
sudo nano /etc/systemd/system/naim-app.service   # Create unit file
sudo systemctl daemon-reload                     # Reload systemd
sudo systemctl start naim-app                    # Start
sudo systemctl enable naim-app                   # Enable at boot
systemctl status naim-app                        # Check status
journalctl -u naim-app -f                        # View logs
```

### systemd Managing PM2

```bash
systemctl status pm2-<username>              # Check PM2 systemd unit
journalctl -u pm2-<username>                 # PM2 daemon logs
journalctl -u pm2-<username> -f              # Follow PM2 daemon logs
sudo systemctl restart pm2-<username>        # Restart PM2 daemon
systemctl cat pm2-<username>                 # View PM2 unit file
```

---

## How They Work Together

```
Internet / Client
        │
        ▼
   ┌─────────┐
   │  Nginx  │   ← reverse proxy, SSL, static files
   └─────────┘
        │  proxy_pass
        ▼
   ┌─────────┐
   │  PM2    │   ← cluster mode, restarts, logs
   └─────────┘
        │
        ▼
   ┌─────────┐
   │ Node.js │   ← your application
   └─────────┘
```

- systemd starts Nginx at boot and restarts it on crash
- systemd starts PM2 at boot (via `pm2 startup`)
- PM2 starts your Node.js app(s) and keeps them alive
- Nginx listens on port 80/443 and forwards to Node.js on `127.0.0.1:5000`

---

## PM2 vs. systemd: Which Should You Use?

Both can keep a Node.js process alive, but they have different strengths.

|                          | **PM2**                      | **systemd**                                           |
| ------------------------ | ---------------------------- | ----------------------------------------------------- |
| **Best for**             | Node.js-specific workflows   | System-level, low-overhead services                   |
| **Auto-restart**         | ✅                           | ✅                                                    |
| **Start on boot**        | ✅ (via `pm2 startup`)       | ✅ (`enable`)                                         |
| **Cluster mode**         | ✅ Built-in (`-i max`)       | ❌ (use Node's `cluster` module or multiple services) |
| **Zero-downtime reload** | ✅ `pm2 reload`              | ❌ (requires restart)                                 |
| **Log management**       | ✅ `pm2 logs`, logrotate     | ✅ `journalctl`                                       |
| **Monitoring dashboard** | ✅ `pm2 monit`               | ❌ (use external tools)                               |
| **External dependency**  | Requires npm install         | Built into Linux                                      |
| **Resource overhead**    | Slightly higher (PM2 daemon) | Minimal                                               |

### Practical Guidance

- **Use PM2 if:** you want cluster mode, zero-downtime reloads, a monitoring dashboard, or are managing multiple Node.js apps.
- **Use systemd directly if:** you want zero extra dependencies and a single lightweight Node.js process.
- **Use both if:** you want systemd to manage the PM2 daemon (the recommended production pattern).
- **Nginx** is independent of this choice — it sits in front either way.

---

## Combined Workflow: Full Deployment

```bash
# 1. Install PM2 globally
npm install pm2@latest -g

# 2. Install Nginx
sudo apt update && sudo apt install -y nginx

# 3. Start your Node.js app with PM2
cd /opt/naim-app
pm2 start server.js --name "naim-app"

# 4. Save the PM2 process list
pm2 save

# 5. Generate the PM2 startup script
pm2 startup
# Copy and run the printed sudo command

# 6. Create the Nginx reverse proxy config
sudo nano /etc/nginx/sites-available/naim-app

# 7. Add the proxy_pass config

# 8. Enable the site
sudo ln -s /etc/nginx/sites-available/naim-app /etc/nginx/sites-enabled/

# 9. Test and reload Nginx
sudo nginx -t
sudo systemctl reload nginx

# 10. Verify everything is running
pm2 status
systemctl status nginx
curl http://localhost:5000
curl http://yourdomain.com
```

---

## Verification and Troubleshooting

```bash
pm2 status                            # Check if app is running
sudo ss -tlnp | grep 5000             # Check port is listening
sudo netstat -tlnp | grep 5000        # Alternative
sudo lsof -i :5000                    # Alternative
sudo ss -tlnp | grep -E ':(80|443)'   # Check Nginx ports
sudo nginx -t                         # Test Nginx config
sudo systemctl status nginx           # Check Nginx status
pm2 logs naim-app --lines 50          # Check app logs
sudo tail -f /var/log/nginx/error.log # Check Nginx error log
journalctl -u pm2-<username> -f       # Check PM2 daemon logs
curl -I http://localhost:5000         # Test app directly
curl -I http://localhost              # Test proxy
curl -I http://yourdomain.com         # Test domain
curl -H "Host: yourdomain.com" http://localhost  # Custom Host header
dig yourdomain.com                    # Check DNS
nslookup yourdomain.com               # Alternative DNS
sudo ufw status                       # Check firewall
sudo firewall-cmd --list-all          # Firewalld check
```

### Port and Process Inspection

```bash
sudo lsof -i :5000                    # Find what listens on port
sudo fuser 5000/tcp                   # Alternative
sudo ss -tlnp | grep 5000             # Alternative
ps aux | grep node                    # List Node.js processes
ps aux | grep nginx                   # List Nginx processes
cat /run/nginx.pid                    # Nginx master PID
cat ~/.pm2/pm2.pid                    # PM2 daemon PID
top                                   # System resources
htop                                  # Better top
free -h                               # Memory
df -h                                 # Disk
```

---

## Quick Reference Card

| Task                 | Command                                  |
| -------------------- | ---------------------------------------- |
| Install PM2          | `npm install pm2@latest -g`              |
| Start app            | `pm2 start server.js --name app`         |
| List apps            | `pm2 list`                               |
| View logs            | `pm2 logs app`                           |
| Reload app           | `pm2 reload app`                         |
| Stop app             | `pm2 stop app`                           |
| Delete app           | `pm2 delete app`                         |
| Save PM2 list        | `pm2 save`                               |
| Enable PM2 on boot   | `pm2 startup`                            |
| Test Nginx config    | `sudo nginx -t`                          |
| Reload Nginx         | `sudo systemctl reload nginx`            |
| Nginx status         | `sudo systemctl status nginx`            |
| Nginx access log     | `sudo tail -f /var/log/nginx/access.log` |
| Nginx error log      | `sudo tail -f /var/log/nginx/error.log`  |
| Reload systemd units | `sudo systemctl daemon-reload`           |
| Service status       | `systemctl status <name>`                |
| Service logs         | `journalctl -u <name> -f`                |
| Enable service       | `sudo systemctl enable <name>`           |
| Start service        | `sudo systemctl start <name>`            |
| Stop service         | `sudo systemctl stop <name>`             |

---

## Uninstall / Cleanup

```bash
pm2 delete all                        # Remove all PM2 processes
pm2 kill                              # Kill PM2 daemon
pm2 unstartup                         # Remove PM2 startup script
npm uninstall -g pm2                  # Uninstall PM2
sudo rm /etc/nginx/sites-enabled/naim-app   # Remove Nginx site
sudo nginx -t                         # Test config
sudo systemctl reload nginx           # Reload Nginx
sudo systemctl stop nginx             # Stop Nginx
sudo systemctl disable nginx          # Disable Nginx at boot
sudo systemctl stop naim-app          # Stop systemd service
sudo systemctl disable naim-app       # Disable service
sudo rm /etc/systemd/system/naim-app.service   # Remove unit file
sudo systemctl daemon-reload          # Reload systemd
```

---

## Further Reading

- [PM2 Quick Start](https://pm2.keymetrics.io/docs/usage/quick-start/)
- [PM2 Process Management](https://pm2.keymetrics.io/docs/usage/process-management/)
- [PM2 Startup Script](https://pm2.keymetrics.io/docs/usage/startup/)
- [PM2 Log Management](https://pm2.keymetrics.io/docs/usage/log-management/)
- [PM2 + Nginx Production Setup](https://pm2.keymetrics.io/docs/tutorial/setup-with-nginx/)
- [Nginx `ngx_http_proxy_module`](http://nginx.org/en/docs/http/ngx_http_proxy_module.html)
- [systemd.unit man page](https://www.freedesktop.org/software/systemd/man/systemd.unit.html)
