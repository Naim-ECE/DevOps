import socket
from datetime import datetime

from flask import Flask, request, render_template_string

app = Flask(__name__)

PAGE = """
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{ title }}</title>
  <style>
    body { font-family: Segoe UI, Arial, sans-serif; background:#0f172a; color:#e2e8f0;
           margin:0; display:flex; min-height:100vh; align-items:center; justify-content:center; }
    .card { background:#1e293b; padding:2.5rem 3rem; border-radius:16px; max-width:640px;
            box-shadow:0 10px 30px rgba(0,0,0,.4); }
    h1 { margin-top:0; color:#38bdf8; }
    a { color:#38bdf8; }
    nav { margin-bottom:1.5rem; }
    nav a { margin-right:1rem; }
    code { background:#0f172a; padding:2px 6px; border-radius:4px; }
    li { margin:.3rem 0; }
  </style>
</head>
<body>
  <div class="card">
    <nav><a href="/">Home</a><a href="/about">About</a></nav>
    {{ body|safe }}
  </div>
</body>
</html>
"""


@app.route("/")
def home():
    body = """
    <h1>Welcome to my Flask App!</h1>
    <p>Hello, I'm <b>Naimur</b>. This Python web application is running on my own
    computer and is being served to the internet through <b>ngrok</b>.</p>
    <p>Try the <a href="/about">About</a> page to learn how it works.</p>
    """
    return render_template_string(PAGE, title="Home", body=body)


@app.route("/about")
def about():
    body = f"""
    <h1>About This Application</h1>
    <p>A small Flask web application built for the
    <i>Host a Python Web Application Locally and Expose It Using ngrok</i> assignment.</p>
    <ul>
      <li><b>Framework:</b> Flask (Python)</li>
      <li><b>Port:</b> 5000</li>
      <li><b>Endpoints:</b> <code>/</code>, <code>/about</code>, <code>/info</code></li>
      <li><b>Exposed with:</b> ngrok tunnel</li>
      <li><b>Server time:</b> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</li>
      <li><b>You are visiting via host:</b> <code>{request.host}</code></li>
    </ul>
    """
    return render_template_string(PAGE, title="About", body=body)


@app.route("/info")
def info():
    """Handy for Task 6: shows how the request reached the app."""
    return {
        "host_header": request.host,
        "client_ip_seen_by_app": request.remote_addr,
        "x_forwarded_for": request.headers.get("X-Forwarded-For"),
        "machine_hostname": socket.gethostname(),
    }


if __name__ == "__main__":
    # 0.0.0.0 = listen on all interfaces, so the private-IP test (Task 3.6) works too.
    app.run(host="0.0.0.0", port=5000, debug=True)
