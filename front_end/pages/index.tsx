import Head from 'next/head'
import { useState } from 'react'

export default function Home() {
  const [activeSection, setActiveSection] = useState('home')
  const [cart, setCart] = useState<{[key: string]: number}>({})
  const [showCart, setShowCart] = useState(false)
  const [quantities, setQuantities] = useState<{[key: string]: number}>({})
  const [checkoutData, setCheckoutData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    deliveryMethod: 'pickup',
    specialInstructions: '',
    addressOver5Miles: false
  })

  const addToCart = (cookieName: string, quantity: number = 1) => {
    setCart(prev => ({
      ...prev,
      [cookieName]: (prev[cookieName] || 0) + quantity
    }))
  }

  const removeFromCart = (cookieName: string) => {
    setCart(prev => {
      const newCart = { ...prev }
      if (newCart[cookieName] > 1) {
        newCart[cookieName] -= 1
      } else {
        delete newCart[cookieName]
      }
      return newCart
    })
  }

  const getCartTotal = () => {
    return Object.entries(cart).reduce((total, [cookieName, quantity]) => {
      const cookie = cookieTypes.find(c => c.name === cookieName)
      if (cookie) {
        const price = parseFloat(cookie.price.replace('$', ''))
        return total + (price * quantity)
      }
      return total
    }, 0)
  }

  const getCartItemCount = () => {
    return Object.values(cart).reduce((total, quantity) => total + quantity, 0)
  }

  const updateQuantity = (cookieName: string, change: number) => {
    setQuantities(prev => ({
      ...prev,
      [cookieName]: Math.max(0, (prev[cookieName] || 0) + change)
    }))
  }

  const handleAddToCart = (cookieName: string) => {
    const quantity = quantities[cookieName] || 0
    if (quantity > 0) {
      addToCart(cookieName, quantity)
      setQuantities(prev => ({
        ...prev,
        [cookieName]: 0
      }))
    }
  }

  const handleCheckoutInputChange = (field: string, value: string) => {
    setCheckoutData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleCheckboxChange = (field: string, checked: boolean) => {
    setCheckoutData(prev => ({
      ...prev,
      [field]: checked
    }))
  }

  const handlePlaceOrder = async () => {
    try {
      // Validate customer information and show alerts if missing
      const missingFields = []
      
      // Check required fields
      if (!checkoutData.firstName.trim()) missingFields.push('First Name')
      if (!checkoutData.lastName.trim()) missingFields.push('Last Name')
      if (!checkoutData.email.trim()) missingFields.push('Email')
      if (!checkoutData.phone.trim()) missingFields.push('Phone')
      
      // Check delivery-specific fields
      if (checkoutData.deliveryMethod === 'delivery') {
        if (!checkoutData.address.trim()) missingFields.push('Address')
        if (!checkoutData.city.trim()) missingFields.push('City')
        if (!checkoutData.state.trim()) missingFields.push('State')
        if (!checkoutData.zipCode.trim()) missingFields.push('ZIP Code')
      }
      
      // Check if cart is empty
      if (Object.keys(cart).length === 0) {
        alert('Your cart is empty!\n\nPlease add some cookies before placing an order.')
        return
      }
      
      // Show alert if customer info is missing
      if (missingFields.length > 0) {
        const missingList = missingFields.join(', ')
        alert(`Missing customer information!\n\nMissing fields: ${missingList}\n\nPlease fill in all required information before placing your order.`)
        return
      }
      
      // Prepare order data
      const orderItems = Object.entries(cart).map(([cookieName, quantity]) => {
        const cookie = cookieTypes.find(c => c.name === cookieName)
        const price = cookie ? parseFloat(cookie.price.replace('$', '')) : 0
        return {
          cookieName,
          quantity,
          price
        }
      })

      const orderData = {
        customerInfo: {
          firstName: checkoutData.firstName,
          lastName: checkoutData.lastName,
          email: checkoutData.email,
          phone: checkoutData.phone,
          address: checkoutData.address,
          city: checkoutData.city,
          state: checkoutData.state,
          zipCode: checkoutData.zipCode
        },
        deliveryMethod: checkoutData.deliveryMethod,
        addressOver5Miles: checkoutData.addressOver5Miles,
        specialInstructions: checkoutData.specialInstructions,
        items: orderItems
      }

      // Call the Python Flask API through nginx
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      const result = await response.json()

      if (response.ok && result.success) {
        alert(`Order placed successfully! Order ID: ${result.orderId}. We will contact you soon to confirm your order.`)
        setCart({})
        setCheckoutData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          address: '',
          city: '',
          state: '',
          zipCode: '',
          deliveryMethod: 'pickup',
          specialInstructions: '',
          addressOver5Miles: false
        })
        setActiveSection('home')
      } else {
        alert(`Error placing order: ${result.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error placing order:', error)
      alert('Failed to place order. Please make sure the backend server is running.')
    }
  }

  const cookieTypes = [
    {
      name: "Chocolate Chip Delight",
      description: "Classic chocolate chip cookies with a perfect balance of sweetness",
      detailedDescription: "Our signature chocolate chip cookies feature premium dark chocolate chunks and organic vanilla extract. Made with our secret family recipe that creates the perfect chewy center with crispy edges.",
      ingredients: ["Organic flour", "Dark chocolate chunks", "Organic butter", "Brown sugar", "Vanilla extract", "Sea salt"],
      allergens: ["Gluten", "Dairy", "Eggs"],
      price: "$15/dozen",
      image: "https://nuscookiestorage.blob.core.windows.net/images/chocolate%20delight-chip.png",
      alt: "Chocolate chip cookies"
    },
    {
      name: "Sugar Cookie Magic",
      description: "Soft and chewy sugar cookies with royal icing decorations",
      detailedDescription: "Delicate sugar cookies decorated with hand-piped royal icing. Each cookie is individually decorated with edible glitter and natural food coloring. Perfect for special occasions and celebrations.",
      ingredients: ["Organic flour", "Organic sugar", "Organic butter", "Free-range eggs", "Vanilla extract", "Royal icing"],
      allergens: ["Gluten", "Dairy", "Eggs"],
      price: "$12/dozen",
      image: "https://nuscookiestorage.blob.core.windows.net/images/suger%20magic%20cookie.jpg",
      alt: "Sugar cookies with icing"
    },
    {
      name: "Oatmeal Raisin Bliss",
      description: "Hearty oatmeal cookies with plump raisins and cinnamon",
      detailedDescription: "Nutritious and satisfying oatmeal cookies packed with plump raisins, organic oats, and warming cinnamon. A wholesome treat that's perfect for breakfast or an afternoon snack.",
      ingredients: ["Organic oats", "Organic flour", "Organic raisins", "Cinnamon", "Organic butter", "Brown sugar"],
      allergens: ["Gluten", "Dairy", "Eggs"],
      price: "$11/dozen",
      image: "https://nuscookiestorage.blob.core.windows.net/images/oatmeal%20raisin%20cookie.jpg",
      alt: "Oatmeal raisin cookies"
    },
    {
      name: "Double Chocolate Heaven",
      description: "Rich chocolate cookies with chocolate chips and cocoa powder",
      detailedDescription: "For true chocolate lovers! These decadent cookies combine rich cocoa powder with premium chocolate chips for an intense chocolate experience. Moist, fudgy, and absolutely irresistible.",
      ingredients: ["Organic cocoa powder", "Dark chocolate chips", "Organic flour", "Organic butter", "Brown sugar", "Vanilla extract"],
      allergens: ["Gluten", "Dairy", "Eggs"],
      price: "$17/dozen",
      image: "https://nuscookiestorage.blob.core.windows.net/images/double%20checolate%20cookie.jpg",
      alt: "Double chocolate cookies"
    },
    {
      name: "Snickerdoodle Classic",
      description: "Soft cinnamon-sugar cookies with a hint of cream of tartar",
      detailedDescription: "Traditional snickerdoodles with a soft, pillowy texture and the perfect balance of cinnamon and sugar. The cream of tartar gives these cookies their signature tang and helps create the perfect chewy texture.",
      ingredients: ["Organic flour", "Organic sugar", "Cinnamon", "Cream of tartar", "Organic butter", "Free-range eggs"],
      allergens: ["Gluten", "Dairy", "Eggs"],
      price: "$10/dozen",
      image: "https://nuscookiestorage.blob.core.windows.net/images/classic%20snickercookie.jpg",
      alt: "Snickerdoodle cookies"
    },
    {
      name: "Peanut Butter Paradise",
      description: "Creamy peanut butter cookies with a perfect crisscross pattern",
      detailedDescription: "Rich and creamy peanut butter cookies with the classic crisscross pattern. Made with natural peanut butter and a touch of sea salt to enhance the nutty flavor. Perfectly soft and chewy.",
      ingredients: ["Natural peanut butter", "Organic flour", "Organic sugar", "Organic butter", "Free-range eggs", "Sea salt"],
      allergens: ["Gluten", "Dairy", "Eggs", "Peanuts"],
      price: "$11/dozen",
      image: "https://nuscookiestorage.blob.core.windows.net/images/peanut%20butter%20paradise.jpeg",
      alt: "Peanut butter cookies"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <Head>
        <title>Nusra's Cookie - Handcrafted Delights</title>
        <meta name="description" content="Delicious homemade cookies made with love by Nusra" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Navigation */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-amber-600">🍪 Nusra's Cookie</span>
            </div>
            <div className="flex items-center space-x-4">
              {activeSection === 'order' && (
                <button 
                  onClick={() => setShowCart(!showCart)}
                  className="relative bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-full transition-colors"
                >
                  🛒 Cart ({getCartItemCount()})
                </button>
              )}
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => setActiveSection('home')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'home' ? 'text-amber-600 bg-amber-50' : 'text-gray-700 hover:text-amber-600'
                }`}
              >
                Home
              </button>
              <button 
                onClick={() => setActiveSection('menu')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'menu' ? 'text-amber-600 bg-amber-50' : 'text-gray-700 hover:text-amber-600'
                }`}
              >
                Menu
              </button>
              <button 
                onClick={() => setActiveSection('order')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'order' ? 'text-amber-600 bg-amber-50' : 'text-gray-700 hover:text-amber-600'
                }`}
              >
                Order
              </button>
              <button 
                onClick={() => setActiveSection('checkout')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'checkout' ? 'text-amber-600 bg-amber-50' : 'text-gray-700 hover:text-amber-600'
                }`}
              >
                Checkout
              </button>
              <button 
                onClick={() => setActiveSection('about')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'about' ? 'text-amber-600 bg-amber-50' : 'text-gray-700 hover:text-amber-600'
                }`}
              >
                About
              </button>
              <button 
                onClick={() => setActiveSection('contact')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'contact' ? 'text-amber-600 bg-amber-50' : 'text-gray-700 hover:text-amber-600'
                }`}
              >
                Contact
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      {activeSection === 'home' && (
        <section className="relative py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-amber-800 mb-6">
              Welcome to Nusra's Cookie
            </h1>
            <p className="text-xl md:text-2xl text-amber-700 mb-8 max-w-3xl mx-auto">
              Handcrafted cookies made with love, using the finest ingredients and traditional recipes passed down through generations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => setActiveSection('menu')}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 px-8 rounded-full text-lg transition-colors shadow-lg"
              >
                View Our Cookies
              </button>
              <button 
                onClick={() => setActiveSection('order')}
                className="border-2 border-amber-600 text-amber-600 hover:bg-amber-600 hover:text-white font-bold py-4 px-8 rounded-full text-lg transition-colors"
              >
                Order Now
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      {activeSection === 'home' && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-amber-800 mb-12">Why Choose Nusra's Cookies?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">🌱</span>
                </div>
                <h3 className="text-xl font-bold text-amber-800 mb-3">100% Organic Ingredients</h3>
                <p className="text-gray-600">
                  We use only certified organic flour, butter, and natural sweeteners. No artificial preservatives or additives.
                </p>
              </div>
              <div className="text-center">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">✨</span>
                </div>
                <h3 className="text-xl font-bold text-amber-800 mb-3">Clean & Fresh</h3>
                <p className="text-gray-600">
                  Every batch is made fresh daily in our certified kitchen. Clean ingredients, clean process, clean conscience.
                </p>
              </div>
              <div className="text-center">
                <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">❤️</span>
                </div>
                <h3 className="text-xl font-bold text-amber-800 mb-3">Made with Love</h3>
                <p className="text-gray-600">
                  Each cookie is handcrafted with traditional techniques and a whole lot of love from our family to yours.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Fresh Ingredients Showcase */}
      {activeSection === 'home' && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-50 to-amber-50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-amber-800 mb-12">Fresh Ingredients, Better Taste</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🌾</span>
                </div>
                <h3 className="font-bold text-amber-800 mb-2">Organic Flour</h3>
                <p className="text-sm text-gray-600">Stone-ground organic wheat flour for the perfect texture</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🧈</span>
                </div>
                <h3 className="font-bold text-amber-800 mb-2">Farm Fresh Butter</h3>
                <p className="text-sm text-gray-600">Local dairy butter for rich, creamy flavor</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🍯</span>
                </div>
                <h3 className="font-bold text-amber-800 mb-2">Natural Sweeteners</h3>
                <p className="text-sm text-gray-600">Raw honey and organic cane sugar only</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🥚</span>
                </div>
                <h3 className="font-bold text-amber-800 mb-2">Free-Range Eggs</h3>
                <p className="text-sm text-gray-600">Fresh eggs from happy, free-range chickens</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Freshly Made Promise */}
      {activeSection === 'home' && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-amber-800 mb-6">Freshly Made Daily</h2>
                <p className="text-lg text-gray-700 mb-6">
                  We believe that freshness makes all the difference. That's why we bake our cookies fresh every morning, 
                  ensuring you get the perfect texture and flavor every time.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <span className="text-green-500 text-xl mr-3">✓</span>
                    <span className="text-gray-700">Baked fresh every morning</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-500 text-xl mr-3">✓</span>
                    <span className="text-gray-700">No preservatives or artificial additives</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-500 text-xl mr-3">✓</span>
                    <span className="text-gray-700">Delivered within 24 hours of baking</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-500 text-xl mr-3">✓</span>
                    <span className="text-gray-700">Made to order for special occasions</span>
                  </div>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-8">
                  <div className="text-6xl mb-4">🍪</div>
                  <h3 className="text-2xl font-bold text-amber-800 mb-4">Today's Fresh Batch</h3>
                  <p className="text-gray-600 mb-4">
                    Our cookies are baked fresh every morning using traditional recipes and the finest ingredients.
                  </p>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Last baked: Today at 6:00 AM</p>
                    <p className="text-sm text-green-600 font-semibold">✓ Fresh & Ready</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Menu Section */}
      {activeSection === 'menu' && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold text-center text-amber-800 mb-4">Our Cookie Collection</h2>
            <p className="text-lg text-center text-gray-600 mb-12 max-w-3xl mx-auto">
              Each cookie is carefully crafted with premium organic ingredients and traditional techniques. 
              Click on any cookie to learn more about its unique characteristics and ingredients.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {cookieTypes.map((cookie, index) => (
                <div key={index} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="text-center mb-4">
                    <img 
                      src={cookie.image} 
                      alt={cookie.alt}
                      className="w-32 h-32 object-cover rounded-lg mx-auto"
                      onError={(e) => {
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDEyOCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiBmaWxsPSIjRkZGRkZGIi8+CjxwYXRoIGQ9Ik02NCAzMkM0OC41MzYgMzIgMzYgNDQuNTM2IDM2IDYwQzM2IDc1LjQ2NCA0OC41MzYgODggNjQgODhDNzkuNDY0IDg4IDkyIDc1LjQ2NCA5MiA2MEM5MiA0NC41MzYgNzkuNDY0IDMyIDY0IDMyWiIgZmlsbD0iI0ZGRkZGRiIgc3Ryb2tlPSIjRkZCNzAwIiBzdHJva2Utd2lkdGg9IjIiLz4KPHN2Zz4K';
                        e.currentTarget.alt = 'Cookie placeholder';
                      }}
                    />
                  </div>
                  <h3 className="text-xl font-bold text-amber-800 mb-2">{cookie.name}</h3>
                  <p className="text-gray-600 mb-3">{cookie.description}</p>
                  
                  {/* Detailed Description */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-amber-700 mb-2">What makes it special:</h4>
                    <p className="text-sm text-gray-600 mb-3">{cookie.detailedDescription}</p>
                  </div>

                  {/* Ingredients */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-amber-700 mb-2">Key Ingredients:</h4>
                    <div className="flex flex-wrap gap-1">
                      {cookie.ingredients.map((ingredient, idx) => (
                        <span key={idx} className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full">
                          {ingredient}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Allergens */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-red-600 mb-2">Allergens:</h4>
                    <div className="flex flex-wrap gap-1">
                      {cookie.allergens.map((allergen, idx) => (
                        <span key={idx} className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                          {allergen}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-2xl font-bold text-amber-600 text-center">{cookie.price}</div>
                </div>
              ))}
            </div>
            
            {/* Order CTA */}
            <div className="text-center mt-12">
              <button 
                onClick={() => setActiveSection('order')}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 px-8 rounded-full text-lg transition-colors shadow-lg"
              >
                Order Your Favorites Now
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Order Section */}
      {activeSection === 'order' && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold text-center text-amber-800 mb-4">Order Your Cookies</h2>
            <p className="text-lg text-center text-gray-600 mb-12 max-w-3xl mx-auto">
              Select your favorite cookies and add them to your cart. All cookies are baked fresh daily!
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {cookieTypes.map((cookie, index) => (
                <div key={index} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="text-center mb-4">
                    <img 
                      src={cookie.image} 
                      alt={cookie.alt}
                      className="w-40 h-40 object-cover rounded-lg mx-auto"
                      onError={(e) => {
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDEyOCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiBmaWxsPSIjRkZGRkZGIi8+CjxwYXRoIGQ9Ik02NCAzMkM0OC41MzYgMzIgMzYgNDQuNTM2IDM2IDYwQzM2IDc1LjQ2NCA0OC41MzYgODggNjQgODhDNzkuNDY0IDg4IDkyIDc1LjQ2NCA5MiA2MEM5MiA0NC41MzYgNzkuNDY0IDMyIDY0IDMyWiIgZmlsbD0iI0ZGRkZGRiIgc3Ryb2tlPSIjRkZCNzAwIiBzdHJva2Utd2lkdGg9IjIiLz4KPHN2Zz4K';
                        e.currentTarget.alt = 'Cookie placeholder';
                      }}
                    />
                  </div>
                  <h3 className="text-xl font-bold text-amber-800 mb-2">{cookie.name}</h3>
                  <p className="text-gray-600 mb-3">{cookie.description}</p>
                  <div className="text-2xl font-bold text-amber-600 mb-4">{cookie.price}</div>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center justify-center space-x-3 mb-4">
                    <button 
                      onClick={() => updateQuantity(cookie.name, -1)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-700 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                      disabled={!quantities[cookie.name]}
                    >
                      -
                    </button>
                    <span className="text-lg font-semibold min-w-[2rem] text-center">
                      {quantities[cookie.name] || 0}
                    </span>
                    <button 
                      onClick={() => updateQuantity(cookie.name, 1)}
                      className="bg-amber-600 hover:bg-amber-700 text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                    >
                      +
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => handleAddToCart(cookie.name)}
                    disabled={!quantities[cookie.name] || quantities[cookie.name] === 0}
                    className={`w-full font-bold py-2 px-4 rounded-lg transition-colors ${
                      quantities[cookie.name] && quantities[cookie.name] > 0
                        ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cart Sidebar */}
      {showCart && activeSection === 'order' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <div className="bg-white w-96 h-full shadow-xl overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-amber-800">Your Cart</h3>
                <button 
                  onClick={() => setShowCart(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              
              {Object.keys(cart).length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🛒</div>
                  <p className="text-gray-500">Your cart is empty</p>
                  <p className="text-sm text-gray-400">Add some delicious cookies!</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {Object.entries(cart).map(([cookieName, quantity]) => {
                      const cookie = cookieTypes.find(c => c.name === cookieName)
                      if (!cookie) return null
                      return (
                        <div key={cookieName} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-semibold text-amber-800">{cookie.name}</h4>
                            <p className="text-sm text-gray-600">{cookie.price}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button 
                              onClick={() => removeFromCart(cookieName)}
                              className="bg-gray-200 hover:bg-gray-300 text-gray-700 w-6 h-6 rounded-full flex items-center justify-center text-sm"
                            >
                              -
                            </button>
                            <span className="w-8 text-center">{quantity}</span>
                            <button 
                              onClick={() => addToCart(cookieName)}
                              className="bg-amber-600 hover:bg-amber-700 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-semibold">Total:</span>
                      <span className="text-2xl font-bold text-amber-600">${getCartTotal().toFixed(2)}</span>
                    </div>
                    <button 
                      onClick={() => {
                        setShowCart(false)
                        setActiveSection('checkout')
                      }}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                    >
                      Proceed to Checkout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Checkout Section */}
      {activeSection === 'checkout' && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center text-amber-800 mb-8">Checkout</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Checkout Form */}
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h3 className="text-2xl font-bold text-amber-800 mb-6">Customer Information</h3>
                
                
                <form className="space-y-6">
                  {/* Personal Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
                      <input
                        type="text"
                        value={checkoutData.firstName}
                        onChange={(e) => handleCheckoutInputChange('firstName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
                      <input
                        type="text"
                        value={checkoutData.lastName}
                        onChange={(e) => handleCheckoutInputChange('lastName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                    <input
                      type="email"
                      value={checkoutData.email}
                      onChange={(e) => handleCheckoutInputChange('email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      value={checkoutData.phone}
                      onChange={(e) => handleCheckoutInputChange('phone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                      required
                    />
                  </div>

                  {/* Delivery Method */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Method *</label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          value="pickup"
                          checked={checkoutData.deliveryMethod === 'pickup'}
                          onChange={(e) => handleCheckoutInputChange('deliveryMethod', e.target.value)}
                          className="mr-2"
                        />
                        <span>Pickup at our Kitchen (Free)</span>
                      </label>
                      <label className="flex items-start">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          value="delivery"
                          checked={checkoutData.deliveryMethod === 'delivery'}
                          onChange={(e) => handleCheckoutInputChange('deliveryMethod', e.target.value)}
                          className="mr-2 mt-1"
                        />
                        <div>
                          <span>Home Delivery</span>
                          <div className="text-sm text-gray-600">
                            Free delivery within 5 miles<br/>
                            +$5.00 for up to 15 miles
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Address (only show if delivery is selected) */}
                  {checkoutData.deliveryMethod === 'delivery' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Street Address *</label>
                        <input
                          type="text"
                          value={checkoutData.address}
                          onChange={(e) => handleCheckoutInputChange('address', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                          required={checkoutData.deliveryMethod === 'delivery'}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                          <input
                            type="text"
                            value={checkoutData.city}
                            onChange={(e) => handleCheckoutInputChange('city', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                            required={checkoutData.deliveryMethod === 'delivery'}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                          <input
                            type="text"
                            value={checkoutData.state}
                            onChange={(e) => handleCheckoutInputChange('state', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                            required={checkoutData.deliveryMethod === 'delivery'}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code *</label>
                          <input
                            type="text"
                            value={checkoutData.zipCode}
                            onChange={(e) => handleCheckoutInputChange('zipCode', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                            required={checkoutData.deliveryMethod === 'delivery'}
                          />
                        </div>
                      </div>
                      
                      {/* Distance Confirmation */}
                      <div className="mt-4">
                        <label className="flex items-start">
                          <input
                            type="checkbox"
                            checked={checkoutData.addressOver5Miles}
                            onChange={(e) => handleCheckboxChange('addressOver5Miles', e.target.checked)}
                            className="mr-2 mt-1"
                          />
                          <div className="text-sm text-gray-700">
                            <span className="font-medium">My address is more than 5 miles from your kitchen</span>
                            <div className="text-xs text-gray-500 mt-1">
                              Checking this box will add a $5.00 delivery fee to your order
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Special Instructions */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Special Instructions</label>
                    <textarea
                      value={checkoutData.specialInstructions}
                      onChange={(e) => handleCheckoutInputChange('specialInstructions', e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="Any special requests or dietary restrictions?"
                    />
                  </div>

                  {/* Payment Information */}
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <h4 className="font-semibold text-amber-800 mb-2">💳 Payment Information</h4>
                    <p className="text-sm text-gray-700">
                      Payment is due at pickup or delivery. We accept all major payment methods including:
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="bg-white px-2 py-1 rounded text-xs text-gray-600">💳 Cash</span>
                      <span className="bg-white px-2 py-1 rounded text-xs text-gray-600">💳 Credit Cards</span>
                      <span className="bg-white px-2 py-1 rounded text-xs text-gray-600">📱 Debit Cards</span>
                      <span className="bg-white px-2 py-1 rounded text-xs text-gray-600">📱 Mobile Pay</span>
                      <span className="bg-white px-2 py-1 rounded text-xs text-gray-600">📱 Venmo</span>
                      <span className="bg-white px-2 py-1 rounded text-xs text-gray-600">📱 PayPal</span>
                    </div>
                  </div>
                </form>
              </div>

              {/* Order Summary */}
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h3 className="text-2xl font-bold text-amber-800 mb-6">Order Summary</h3>
                
                {Object.keys(cart).length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-6xl mb-4">🛒</div>
                    <p className="text-gray-500">Your cart is empty</p>
                    <button 
                      onClick={() => setActiveSection('order')}
                      className="mt-4 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4 mb-6">
                      {Object.entries(cart).map(([cookieName, quantity]) => {
                        const cookie = cookieTypes.find(c => c.name === cookieName)
                        if (!cookie) return null
                        const price = parseFloat(cookie.price.replace('$', ''))
                        return (
                          <div key={cookieName} className="flex justify-between items-center py-2 border-b border-gray-200">
                            <div>
                              <h4 className="font-semibold text-amber-800">{cookie.name}</h4>
                              <p className="text-sm text-gray-600">Qty: {quantity}</p>
                            </div>
                            <span className="font-semibold">${(price * quantity).toFixed(2)}</span>
                          </div>
                        )
                      })}
                    </div>
                    
                    <div className="space-y-2 mb-6">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>${getCartTotal().toFixed(2)}</span>
                      </div>
                      {checkoutData.deliveryMethod === 'delivery' && checkoutData.addressOver5Miles && (
                        <div className="flex justify-between">
                          <span>Delivery Fee (5+ miles):</span>
                          <span>$5.00</span>
                        </div>
                      )}
                      <div className="flex justify-between text-lg font-bold border-t pt-2">
                        <span>Total:</span>
                        <span className="text-amber-600">
                          ${(getCartTotal() + (checkoutData.deliveryMethod === 'delivery' && checkoutData.addressOver5Miles ? 5 : 0)).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={handlePlaceOrder}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                    >
                      Place Order
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      {activeSection === 'about' && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-amber-800 mb-8">About Nusra</h2>
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-8xl mb-6">👩‍🍳</div>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                Hi, I'm Nusra! I've been passionate about baking since I was a little girl, watching my grandmother 
                create magic in the kitchen. Every cookie I make is crafted with the same love and attention to detail 
                that she taught me.
              </p>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                Using only the finest ingredients and traditional techniques, I create cookies that bring joy and 
                comfort to every bite. Each recipe has been perfected over years of practice and countless taste tests 
                with family and friends.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                When you order from Nusra's Cookie, you're not just getting delicious treats – you're getting a 
                piece of my heart and the warmth of home.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      {activeSection === 'contact' && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-center text-amber-800 mb-12">Get In Touch</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h3 className="text-2xl font-bold text-amber-800 mb-6">Order Information</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">📞</span>
                    <span className="text-lg">(555) 123-COOKIE</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">📧</span>
                    <span className="text-lg">orders@nusracookie.com</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">📍</span>
                    <span className="text-lg">123 Cookie Lane, Sweet City, SC 12345</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">🕒</span>
                    <span className="text-lg">Mon-Fri: 9AM-6PM, Sat: 10AM-4PM</span>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h3 className="text-2xl font-bold text-amber-800 mb-6">Special Orders</h3>
                <p className="text-gray-700 mb-4">
                  Need cookies for a special occasion? I offer custom orders for birthdays, weddings, 
                  holidays, and corporate events.
                </p>
                <ul className="text-gray-700 space-y-2">
                  <li>• Custom flavors and decorations</li>
                  <li>• Gift boxes and packaging</li>
                  <li>• Bulk orders available</li>
                  <li>• 48-hour notice required</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-amber-800 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-lg mb-2">🍪 Nusra's Cookie - Made with Love</p>
          <p className="text-amber-200">© 2024 Nusra's Cookie. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}