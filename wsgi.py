#!/usr/bin/env python3
"""
WSGI entry point for Nusra's Cookie Flask application
"""

import sys
import os

# Add the current directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Import the Flask app
from app import app

# This is the WSGI application
application = app

if __name__ == "__main__":
    # For development
    app.run(host='127.0.0.1', port=5001, debug=True)
