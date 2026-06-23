# BigQuery Release Notes Explorer 🚀

An interactive, premium web application built with **Python Flask** and **Vanilla HTML, CSS, and JavaScript** that parses the official Google Cloud BigQuery Release Notes feed. It provides developers with a sleek timeline dashboard to search, filter, and draft updates to share on X (formerly Twitter) using an integrated mock social media composer.

## ✨ Features

-   **Automatic Categorization**: Splits the Atom feed updates into distinct categorizations: **Feature**, **Change**, **Announcement**, and **Issue**.
-   **High-Tech Interface**: Modern dark glassmorphism layout complete with hover transitions, interactive select states, and custom timeline animations.
-   **Live Search & Filters**: Filter release notes in real-time by category or search term keywords.
-   **Integrated Tweet Composer**: Select any update card to instantly generate a formatted tweet, complete with a character counter progress ring and X link preview.
-   **Smart Feed Cache**: Avoids rate limits by caching fetched XML feed data locally.

## 🛠️ Technology Stack

-   **Backend**: Python Flask, Requests, BeautifulSoup4, XML ElementTree
-   **Frontend**: Plain HTML5, Vanilla CSS3, JavaScript (ES6+), FontAwesome Icons, Google Fonts (*Outfit* & *Plus Jakarta Sans*)

## 📦 Project Structure

```text
bigquery-release-notes-app/
├── templates/
│   └── index.html          # HTML dashboard template
├── static/
│   ├── style.css           # Styling (Glassmorphism layout)
│   └── app.js              # State logic, filters, and Tweet composer
├── app.py                  # Flask web server and XML parser
├── requirements.txt        # Python dependency requirements
├── run.bat                 # Automated Windows startup script
└── README.md               # Project documentation (this file)
```

## 🚀 Setup & Launch (Windows)

1.  Clone this repository or navigate to the project directory.
2.  Double-click **`run.bat`** to start. 
    *   This script will automatically create a local virtual environment (`venv`), install requirements, and boot up the Flask web server.
3.  Open your browser and navigate to:
    ```text
    http://127.0.0.1:5000/
    ```

---
*Created for Google Cloud BigQuery developers.*
