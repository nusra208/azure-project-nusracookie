from flask import Flask, request, jsonify
import json
from datetime import datetime
import uuid
import logging
from azure.data.tables import TableClient
from azure.identity import DefaultAzureCredential

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Configure CORS with specific settings
#CORS(app, 
#     origins=["http://localhost:3000", "http://127.0.0.1:3000"],
#     methods=["GET", "POST", "OPTIONS"],
#     allow_headers=["Content-Type", "Authorization"],
#     supports_credentials=True)

# Azure Table Storage configuration
storage_account_name = "nuscookiestorage"
table_name = "ordertable"

def get_table_client():
    """Get Azure Table Storage client"""
    try:
        credential = DefaultAzureCredential()
        table_client = TableClient(
            endpoint=f"https://{storage_account_name}.table.core.windows.net/",
            table_name=table_name,
            credential=credential
        )
        return table_client
    except Exception as e:
        logger.error(f"Failed to create table client: {e}")
        return None

@app.route('/api/orders', methods=['POST', 'OPTIONS'])
def create_order():
    # Handle preflight OPTIONS request
    if request.method == 'OPTIONS':
        logger.info("Handling preflight OPTIONS request")
        return jsonify({'status': 'ok'}), 200
    
    try:
        logger.info(f"Received {request.method} request from {request.remote_addr}")
        logger.info(f"Request headers: {dict(request.headers)}")
        
        # Get the order data from the request
        order_data = request.get_json()
        
        if not order_data:
            logger.error("No JSON data received")
            return jsonify({
                'success': False,
                'error': 'No data received'
            }), 400
        
        # Generate a unique order ID
        order_id = str(uuid.uuid4())
        
        # Add order metadata
        order_data['orderId'] = order_id
        order_data['timestamp'] = datetime.now().isoformat()
        order_data['status'] = 'pending'
        
        # Print the order data (you can replace this with database storage)
        print("=" * 50)
        print("NEW ORDER RECEIVED")
        print("=" * 50)
        print(f"Order ID: {order_id}")
        print(f"Customer: {order_data.get('customerInfo', {}).get('firstName', '')} {order_data.get('customerInfo', {}).get('lastName', '')}")
        print(f"Email: {order_data.get('customerInfo', {}).get('email', '')}")
        print(f"Phone: {order_data.get('customerInfo', {}).get('phone', '')}")
        print(f"Delivery Method: {order_data.get('deliveryMethod', '')}")
        
        if order_data.get('deliveryMethod') == 'delivery':
            print(f"Address: {order_data.get('customerInfo', {}).get('address', '')}")
            print(f"City: {order_data.get('customerInfo', {}).get('city', '')}")
            print(f"State: {order_data.get('customerInfo', {}).get('state', '')}")
            print(f"ZIP: {order_data.get('customerInfo', {}).get('zipCode', '')}")
            print(f"Over 5 miles: {order_data.get('addressOver5Miles', False)}")
        
        print(f"Special Instructions: {order_data.get('specialInstructions', 'None')}")
        print("\nOrder Items:")
        
        total = 0
        for item in order_data.get('items', []):
            item_total = item.get('price', 0) * item.get('quantity', 0)
            total += item_total
            print(f"  - {item.get('cookieName', '')} x{item.get('quantity', 0)} @ ${item.get('price', 0):.2f} = ${item_total:.2f}")
        
        # Add delivery fee if applicable
        delivery_fee = 0
        if order_data.get('deliveryMethod') == 'delivery' and order_data.get('addressOver5Miles'):
            delivery_fee = 5.00
            total += delivery_fee
            print(f"  - Delivery Fee (5+ miles): $5.00")
        
        print(f"\nTOTAL: ${total:.2f}")
        print("=" * 50)
        
        # Save order to Azure Table Storage
        try:
            table_client = get_table_client()
            if table_client:
                # Extract customer info from order data
                customer_info = order_data.get('customerInfo', {})
                
                # Create entity for Azure Table Storage
                entity = {
                    'PartitionKey': order_data.get('deliveryMethod', 'pickup'),
                    'RowKey': order_id,
                    'OrderId': order_id,
                    'CustomerFirstName': customer_info.get('firstName', ''),
                    'CustomerLastName': customer_info.get('lastName', ''),
                    'CustomerEmail': customer_info.get('email', ''),
                    'CustomerPhone': customer_info.get('phone', ''),
                    'DeliveryMethod': order_data.get('deliveryMethod', 'pickup'),
                    'Address': customer_info.get('address', ''),
                    'City': customer_info.get('city', ''),
                    'State': customer_info.get('state', ''),
                    'ZipCode': customer_info.get('zipCode', ''),
                    'AddressOver5Miles': order_data.get('addressOver5Miles', False),
                    'SpecialInstructions': order_data.get('specialInstructions', ''),
                    'TotalAmount': total,
                    'DeliveryFee': delivery_fee,
                    'OrderItems': json.dumps(order_data.get('items', [])),
                    'Status': 'pending',
                    'CreatedAt': datetime.now().isoformat()
                }
                
                # Insert entity into Azure Table Storage
                table_client.create_entity(entity)
                print(f"✅ Order saved to Azure Table Storage: {order_id}")
                
            else:
                print("⚠️  Azure Table Storage not available - order not saved to database")
                
        except Exception as e:
            logger.error(f"Failed to save order to Azure Table Storage: {e}")
            print(f"❌ Error saving to Azure Table Storage: {e}")
        
        return jsonify({
            'success': True,
            'orderId': order_id,
            'message': 'Order received successfully!'
        }), 200
        
    except Exception as e:
        print(f"Error processing order: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to process order'
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    logger.info("Health check requested")
    return jsonify({'status': 'healthy', 'message': 'Order API is running'}), 200

@app.route('/api/test', methods=['GET', 'POST'])
def test_endpoint():
    logger.info(f"Test endpoint called with {request.method}")
    return jsonify({
        'message': 'Test endpoint working',
        'method': request.method,
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/api/orders', methods=['GET'])
def get_orders():
    """Get orders from Azure Table Storage"""
    try:
        table_client = get_table_client()
        if not table_client:
            return jsonify({
                'success': False,
                'error': 'Azure Table Storage not available'
            }), 500
        
        # Query all orders
        entities = table_client.query_entities("")
        orders = []
        
        for entity in entities:
            # Convert Azure entity to JSON-serializable format
            order = {
                'OrderId': entity.get('OrderId', ''),
                'CustomerFirstName': entity.get('CustomerFirstName', ''),
                'CustomerLastName': entity.get('CustomerLastName', ''),
                'CustomerEmail': entity.get('CustomerEmail', ''),
                'CustomerPhone': entity.get('CustomerPhone', ''),
                'DeliveryMethod': entity.get('DeliveryMethod', ''),
                'Address': entity.get('Address', ''),
                'City': entity.get('City', ''),
                'State': entity.get('State', ''),
                'ZipCode': entity.get('ZipCode', ''),
                'AddressOver5Miles': entity.get('AddressOver5Miles', False),
                'SpecialInstructions': entity.get('SpecialInstructions', ''),
                'TotalAmount': entity.get('TotalAmount', 0),
                'DeliveryFee': entity.get('DeliveryFee', 0),
                'OrderItems': json.loads(entity.get('OrderItems', '[]')),
                'Status': entity.get('Status', ''),
                'CreatedAt': entity.get('CreatedAt', '')
            }
            orders.append(order)
        
        return jsonify({
            'success': True,
            'orders': orders,
            'count': len(orders)
        }), 200
        
    except Exception as e:
        logger.error(f"Failed to retrieve orders: {e}")
        return jsonify({
            'success': False,
            'error': f'Failed to retrieve orders: {str(e)}'
        }), 500

if __name__ == '__main__':
    print("=" * 60)
    print("🍪 Starting Nusra's Cookie Order API Server")
    print("=" * 60)
    print("API Endpoints:")
    print("  POST /api/orders - Create new order")
    print("  GET  /api/health - Health check")
    print("  GET  /api/test  - Test endpoint")
    print("\nServer Configuration:")
    print("  Host: 0.0.0.0 (all interfaces)")
    print("  Port: 5001")
    print("  CORS: Enabled for localhost:3000")
    print("\nServer will start on:")
    print("  http://localhost:5001")
    print("  http://127.0.0.1:5001")
    print("=" * 60)
    
    try:
        app.run(debug=True, host='0.0.0.0', port=5001, threaded=True)
    except Exception as e:
        logger.error(f"Failed to start server: {e}")
        print(f"❌ Server failed to start: {e}")
        print("\nTroubleshooting:")
        print("1. Check if port 5001 is already in use")
        print("2. Try running: lsof -i :5001")
        print("3. Kill any process using port 5001")
        print("4. Try a different port by changing the port number")
