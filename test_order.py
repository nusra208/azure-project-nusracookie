#!/usr/bin/env python3
"""
Test script to demonstrate the print output from the Flask server
"""

import requests
import json
import time

def test_order():
    print("🧪 Testing Order Endpoint")
    print("=" * 40)
    
    # Test data
    order_data = {
        "customerInfo": {
            "firstName": "John",
            "lastName": "Doe",
            "email": "john@example.com",
            "phone": "555-1234",
            "address": "123 Main St",
            "city": "Anytown",
            "state": "CA",
            "zipCode": "12345"
        },
        "deliveryMethod": "delivery",
        "addressOver5Miles": False,
        "specialInstructions": "Please ring doorbell",
        "items": [
            {
                "cookieName": "Chocolate Chip Delight",
                "quantity": 2,
                "price": 12.0
            },
            {
                "cookieName": "Sugar Cookie Magic", 
                "quantity": 1,
                "price": 10.0
            }
        ]
    }
    
    try:
        print("📤 Sending order to server...")
        response = requests.post(
            'http://localhost:5001/api/orders',
            headers={'Content-Type': 'application/json'},
            json=order_data,
            timeout=10
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Order successful! Order ID: {result.get('orderId')}")
            print("📋 Check the Python server terminal for detailed print output!")
        else:
            print(f"❌ Order failed: {response.status_code}")
            print(f"Response: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server. Make sure it's running on port 5001")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_order()
