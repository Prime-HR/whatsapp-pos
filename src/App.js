import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingCart, 
  Package, 
  History, 
  Send, 
  Camera, 
  Trash2, 
  Plus, 
  Minus, 
  Search,
  User,
  Smartphone,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Settings,
  Store,
  MapPin,
  Phone,
  Edit,
  Save,
  X,
  Shield,
  Users,
  Download,
  Upload,
  LogOut,
  LogIn,
  Eye,
  EyeOff,
  Lock,
  Barcode,
  QrCode,
  Scan,
  Truck,
  PackageOpen,
  Calculator
} from 'lucide-react';
import './App.css';

// Sample sales so the demo's Sales History and Analytics have something to show.
const DEMO_ITEMS = {
  coke: { id: 1, name: 'Coca Cola 500ml', price: 3.50, costPrice: 2.00, sku: 'COKE-500' },
  voltic: { id: 2, name: 'Voltic Water 750ml', price: 2.00, costPrice: 1.00, sku: 'VOLT-750' },
  indomie: { id: 3, name: 'Indomie Chicken', price: 1.50, costPrice: 0.80, sku: 'INDO-CHK' }
};

const makeDemoSale = (n, shopId, shopName, hoursAgo, lines, soldBy, userId, customerPhone = '') => {
  const items = lines.map(([key, quantity]) => ({ ...DEMO_ITEMS[key], quantity }));
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = total * 0.03;
  const profit = items.reduce((sum, item) => sum + (item.price - item.costPrice) * item.quantity, 0);
  const when = new Date(Date.now() - hoursAgo * 3600 * 1000);
  const ymd = `${when.getFullYear()}${String(when.getMonth() + 1).padStart(2, '0')}${String(when.getDate()).padStart(2, '0')}`;
  return {
    id: when.getTime() + n,
    code: `${shopName.substring(0, 3).toUpperCase()}${ymd}-${String(n).padStart(4, '0')}`,
    items,
    total,
    tax,
    finalTotal: total + tax,
    profit,
    customerPhone,
    timestamp: when.toISOString(),
    type: 'digital',
    shopId,
    shopName,
    soldBy,
    userId
  };
};

const DEMO_SALES = [
  makeDemoSale(1, 1, 'Accra Central Shop', 30, [['coke', 6], ['indomie', 10]], 'Kofi Boateng', 3),
  makeDemoSale(2, 1, 'Accra Central Shop', 26, [['voltic', 12]], 'Ama Serwaa', 2, '+233244112233'),
  makeDemoSale(3, 1, 'Accra Central Shop', 7, [['coke', 4], ['voltic', 4], ['indomie', 6]], 'Kofi Boateng', 3),
  makeDemoSale(4, 1, 'Accra Central Shop', 5, [['indomie', 20]], 'Kwame Mensah', 1, '+233209876543'),
  makeDemoSale(5, 1, 'Accra Central Shop', 3, [['coke', 2], ['indomie', 4]], 'Kofi Boateng', 3),
  makeDemoSale(6, 1, 'Accra Central Shop', 1, [['coke', 10], ['voltic', 6]], 'Ama Serwaa', 2),
  makeDemoSale(1, 2, 'Kumasi Branch', 28, [['indomie', 15], ['voltic', 5]], 'Ama Serwaa', 2),
  makeDemoSale(2, 2, 'Kumasi Branch', 6, [['coke', 8]], 'Ama Serwaa', 2, '+233551234567'),
  makeDemoSale(3, 2, 'Kumasi Branch', 2, [['voltic', 10], ['indomie', 8]], 'Ama Serwaa', 2)
];

const WhatsAppPOSSystem = () => {
  // Enhanced user management with authentication
  const [users, setUsers] = useState([
    {
      id: 1,
      username: 'admin',
      password: 'admin123',
      name: 'Kwame Mensah',
      role: 'admin',
      shopId: 1,
      phone: '+233501234567',
      isActive: true,
      permissions: ['all']
    },
    {
      id: 2,
      username: 'manager',
      password: 'manager123',
      name: 'Ama Serwaa',
      role: 'manager',
      shopId: 1,
      phone: '+233502345678',
      isActive: true,
      permissions: ['sales', 'inventory', 'reports']
    },
    {
      id: 3,
      username: 'cashier',
      password: 'cashier123',
      name: 'Kofi Boateng',
      role: 'employee',
      shopId: 1,
      phone: '+233503456789',
      isActive: true,
      permissions: ['sales']
    }
  ]);

  const [currentUser, setCurrentUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  // Multi-shop support
  const [shops, setShops] = useState([
    {
      id: 1,
      name: 'Accra Central Shop',
      location: 'Accra Central, Ghana',
      phone: '+233501234567',
      ownerName: 'Kwame Mensah',
      currency: 'GH₵',
      taxRate: 3,
      whatsappNumbers: [
        { id: 1, number: '+233501234567', name: 'Owner', isActive: true },
        { id: 2, number: '+233502345678', name: 'Manager', isActive: true }
      ]
    },
    {
      id: 2,
      name: 'Kumasi Branch',
      location: 'Kumasi, Ghana',
      phone: '+233502234567',
      ownerName: 'Ama Serwaa',
      currency: 'GH₵',
      taxRate: 3,
      whatsappNumbers: [
        { id: 1, number: '+233502234567', name: 'Owner', isActive: true }
      ]
    }
  ]);

  const [currentShopId, setCurrentShopId] = useState(1);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [sales, setSales] = useState(DEMO_SALES);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('pos');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [editingShop, setEditingShop] = useState(null);
  const [editingWhatsapp, setEditingWhatsapp] = useState(null);
  const [newWhatsappNumber, setNewWhatsappNumber] = useState({ number: '', name: '' });

  // New Inventory Management States
  const [inventoryReceiving, setInventoryReceiving] = useState({
    show: false,
    productCode: '',
    productName: '',
    quantity: '',
    costPrice: '',
    sellingPrice: '',
    category: '',
    barcode: ''
  });

  const [barcodeScanner, setBarcodeScanner] = useState({
    show: false,
    mode: 'inventory', // 'inventory' or 'checkout'
    scannedData: ''
  });

  const [inventoryHistory, setInventoryHistory] = useState([]);
  const videoRef = useRef(null);
  const [scanning, setScanning] = useState(false);

  // Get current shop
  const currentShop = shops.find(shop => shop.id === currentShopId) || shops[0];

  // Check user permissions
  const hasPermission = (permission) => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    return currentUser.permissions.includes('all') || currentUser.permissions.includes(permission);
  };

  // Each shop keeps its own stock while the demo is open
  const productsByShop = useRef({});
  const productsShopId = useRef(null);

  // Initialize products for current shop
  useEffect(() => {
    if (productsShopId.current === currentShopId) return;
    if (productsShopId.current !== null) {
      productsByShop.current[productsShopId.current] = products;
    }
    productsShopId.current = currentShopId;
    if (productsByShop.current[currentShopId]) {
      setProducts(productsByShop.current[currentShopId]);
      setCart([]);
      return;
    }
    const shopProducts = [
      { 
        id: 1, 
        name: 'Coca Cola 500ml', 
        price: 3.50, 
        costPrice: 2.00, 
        stock: 45, 
        sku: 'COKE-500', 
        barcode: '123456789012',
        category: 'Beverages', 
        shopId: currentShopId,
        totalReceived: 200,
        totalSold: 155
      },
      { 
        id: 2, 
        name: 'Voltic Water 750ml', 
        price: 2.00, 
        costPrice: 1.00, 
        stock: 30, 
        sku: 'VOLT-750', 
        barcode: '123456789013',
        category: 'Beverages', 
        shopId: currentShopId,
        totalReceived: 100,
        totalSold: 70
      },
      { 
        id: 3, 
        name: 'Indomie Chicken', 
        price: 1.50, 
        costPrice: 0.80, 
        stock: 120, 
        sku: 'INDO-CHK', 
        barcode: '123456789014',
        category: 'Food', 
        shopId: currentShopId,
        totalReceived: 300,
        totalSold: 180
      },
    ].filter(product => product.shopId === currentShopId);
    
    setProducts(shopProducts);
    setCart([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentShopId]);

  // Auto-login for demo
  useEffect(() => {
    const demoLogin = () => {
      setCurrentUser(users[0]); // Auto-login as admin
      setShowLogin(false);
    };
    demoLogin();
  }, []);

  // Login function
  const handleLogin = (e) => {
    e.preventDefault();
    const user = users.find(u => 
      u.username === loginForm.username && 
      u.password === loginForm.password &&
      u.isActive
    );

    if (user) {
      setCurrentUser(user);
      setShowLogin(false);
      setLoginForm({ username: '', password: '' });
      addNotification(`Welcome back, ${user.name}!`, 'success');
    } else {
      addNotification('Invalid username or password', 'error');
    }
  };

  // Logout function
  const handleLogout = () => {
    setCurrentUser(null);
    setShowLogin(true);
    setCart([]);
    setActiveTab('pos');
    addNotification('Logged out successfully', 'info');
  };

  // Switch user (for demo purposes - admin can switch to other roles)
  const switchUser = (userId) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      // Go back to the till if the new user cannot open the current tab
      const tabPermission = { pos: 'sales', inventory: 'inventory', receiving: 'inventory', sales: 'reports', analytics: 'reports', shops: 'settings', users: 'settings', settings: 'settings' }[activeTab];
      const allowed = user.role === 'admin' || user.permissions.includes('all') || user.permissions.includes(tabPermission);
      if (!allowed) setActiveTab('pos');
      addNotification(`Switched to ${user.name} (${user.role})`, 'info');
    }
  };

  // Generate unique receipt code with shop prefix
  const generateReceiptCode = () => {
    const date = new Date();
    const shopPrefix = currentShop.name.substring(0, 3).toUpperCase();
    return `${shopPrefix}${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${String(sales.filter(s => s.shopId === currentShopId).length + 1).padStart(4, '0')}`;
  };

  // Inventory Management Functions
  const receiveInventory = () => {
    if (!inventoryReceiving.productCode || !inventoryReceiving.quantity) {
      addNotification('Please enter product code and quantity', 'error');
      return;
    }

    const quantity = parseInt(inventoryReceiving.quantity);
    const costPrice = parseFloat(inventoryReceiving.costPrice) || 0;
    const sellingPrice = parseFloat(inventoryReceiving.sellingPrice) || costPrice * 1.5;

    // Check if product exists
    const existingProduct = products.find(p => 
      p.sku === inventoryReceiving.productCode || 
      p.barcode === inventoryReceiving.productCode ||
      p.name.toLowerCase() === inventoryReceiving.productCode.toLowerCase()
    );

    if (existingProduct) {
      // Update existing product
      const updatedProducts = products.map(p => 
        p.id === existingProduct.id 
          ? { 
              ...p, 
              stock: p.stock + quantity,
              costPrice: costPrice || p.costPrice,
              price: sellingPrice || p.price,
              totalReceived: p.totalReceived + quantity
            }
          : p
      );
      setProducts(updatedProducts);
      addNotification(`Updated ${existingProduct.name} - Added ${quantity} units`, 'success');
    } else {
      // Create new product
      const newProduct = {
        id: Date.now(),
        name: inventoryReceiving.productName || `Product ${inventoryReceiving.productCode}`,
        price: sellingPrice,
        costPrice: costPrice,
        stock: quantity,
        sku: inventoryReceiving.productCode,
        barcode: inventoryReceiving.barcode || inventoryReceiving.productCode,
        category: inventoryReceiving.category || 'General',
        shopId: currentShopId,
        totalReceived: quantity,
        totalSold: 0
      };
      setProducts([...products, newProduct]);
      addNotification(`Added new product: ${newProduct.name}`, 'success');
    }

    // Add to inventory history
    const inventoryRecord = {
      id: Date.now(),
      productCode: inventoryReceiving.productCode,
      productName: existingProduct?.name || inventoryReceiving.productName,
      quantity: quantity,
      costPrice: costPrice,
      timestamp: new Date().toISOString(),
      receivedBy: currentUser.name,
      type: existingProduct ? 'restock' : 'new'
    };
    setInventoryHistory([inventoryRecord, ...inventoryHistory]);

    // Send WhatsApp notification to owners
    sendInventoryNotification(inventoryRecord, existingProduct);

    // Reset form
    setInventoryReceiving({
      show: false,
      productCode: '',
      productName: '',
      quantity: '',
      costPrice: '',
      sellingPrice: '',
      category: '',
      barcode: ''
    });
  };

  // Send inventory notification to WhatsApp
  const sendInventoryNotification = (inventoryRecord, existingProduct) => {
    const activeNumbers = currentShop.whatsappNumbers.filter(w => w.isActive);
    
    const message = `
📦 *INVENTORY UPDATE - ${currentShop.name}*
━━━━━━━━━━━━━━━━━━
🆕 *${inventoryRecord.type === 'new' ? 'NEW PRODUCT' : 'RESTOCK'}*
📛 Product: ${inventoryRecord.productName}
🔢 Code: ${inventoryRecord.productCode}
📦 Quantity: +${inventoryRecord.quantity} units
💰 Cost: ${currentShop.currency}${inventoryRecord.costPrice.toFixed(2)}
👤 Received by: ${inventoryRecord.receivedBy}
⏰ ${new Date(inventoryRecord.timestamp).toLocaleString()}
${existingProduct ? `📊 Total Stock: ${existingProduct.stock + inventoryRecord.quantity} units` : ''}
    `.trim();

    // Send to all active WhatsApp numbers
    activeNumbers.forEach(whatsapp => {
      console.log(`📱 Inventory update to ${whatsapp.name} (${whatsapp.number}):`, message);
    });

    addNotification(`📱 Inventory update sent to ${activeNumbers.length} WhatsApp numbers`, 'info');
  };

  // Barcode Scanner Simulation
  const simulateBarcodeScan = (mode = 'checkout') => {
    setBarcodeScanner({
      show: true,
      mode: mode,
      scannedData: ''
    });
    setScanning(true);

    // Simulate scanning process
    setTimeout(() => {
      const sampleBarcodes = ['123456789012', '123456789013', '123456789014'];
      const randomBarcode = sampleBarcodes[Math.floor(Math.random() * sampleBarcodes.length)];
      
      setBarcodeScanner(prev => ({
        ...prev,
        scannedData: randomBarcode
      }));
      setScanning(false);

      // Auto-process after scan
      setTimeout(() => {
        processScannedBarcode(randomBarcode, mode);
      }, 1000);
    }, 2000);
  };

  const processScannedBarcode = (barcode, mode) => {
    const product = products.find(p => p.barcode === barcode || p.sku === barcode);
    
    if (product) {
      if (mode === 'checkout') {
        // Add to cart for checkout
        addToCart(product);
        addNotification(`Scanned: ${product.name}`, 'success');
      } else {
        // Fill inventory form
        setInventoryReceiving(prev => ({
          ...prev,
          productCode: product.sku,
          productName: product.name,
          costPrice: product.costPrice.toString(),
          sellingPrice: product.price.toString(),
          category: product.category,
          barcode: product.barcode
        }));
        addNotification(`Product found: ${product.name}`, 'success');
      }
    } else {
      addNotification('Product not found! Please add product first.', 'error');
      if (mode === 'inventory') {
        setInventoryReceiving(prev => ({
          ...prev,
          productCode: barcode,
          barcode: barcode
        }));
      }
    }

    setBarcodeScanner({
      show: false,
      mode: 'checkout',
      scannedData: ''
    });
  };

  // Quick inventory by product code
  const quickInventoryAdd = (productCode, quantity = 1) => {
    const product = products.find(p => 
      p.sku === productCode || 
      p.barcode === productCode ||
      p.name.toLowerCase().includes(productCode.toLowerCase())
    );

    if (product) {
      const updatedProducts = products.map(p => 
        p.id === product.id 
          ? { 
              ...p, 
              stock: p.stock + quantity,
              totalReceived: p.totalReceived + quantity
            }
          : p
      );
      setProducts(updatedProducts);

      const inventoryRecord = {
        id: Date.now(),
        productCode: product.sku,
        productName: product.name,
        quantity: quantity,
        costPrice: product.costPrice,
        timestamp: new Date().toISOString(),
        receivedBy: currentUser.name,
        type: 'quick_restock'
      };
      setInventoryHistory([inventoryRecord, ...inventoryHistory]);

      addNotification(`Quick restock: ${product.name} (+${quantity})`, 'success');
      sendInventoryNotification(inventoryRecord, product);
    } else {
      addNotification('Product not found! Use full inventory form.', 'error');
    }
  };

  // Add product to cart
  const addToCart = (product) => {
    if (product.stock === 0) {
      addNotification(`${product.name} is out of stock!`, 'error');
      return;
    }

    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        addNotification(`Only ${product.stock} ${product.name} available!`, 'warning');
        return;
      }
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    addNotification(`Added ${product.name} to cart`, 'success');
  };

  // Update cart quantity
  const updateQuantity = (id, change) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + change;
        const product = products.find(p => p.id === id);
        
        if (newQty > product.stock) {
          addNotification(`Only ${product.stock} ${product.name} available!`, 'warning');
          return item;
        }
        
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  // Remove from cart
  const removeFromCart = (id) => {
    const item = cart.find(item => item.id === id);
    setCart(cart.filter(item => item.id !== id));
    addNotification(`Removed ${item.name} from cart`, 'info');
  };

  // Calculate total
  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  // Calculate tax
  const calculateTax = () => {
    return (calculateTotal() * currentShop.taxRate) / 100;
  };

  // Calculate final total
  const calculateFinalTotal = () => {
    return calculateTotal() + calculateTax();
  };

  // Calculate profit
  const calculateProfit = () => {
    return cart.reduce((sum, item) => sum + ((item.price - item.costPrice) * item.quantity), 0);
  };

  // Process sale
  const processSale = () => {
    if (cart.length === 0) {
      addNotification('Cart is empty! Add products first.', 'error');
      return;
    }

    const receiptCode = generateReceiptCode();
    const total = calculateTotal();
    const tax = calculateTax();
    const finalTotal = calculateFinalTotal();
    const profit = calculateProfit();

    // Create sale record
    const sale = {
      id: Date.now(),
      code: receiptCode,
      items: [...cart],
      total: total,
      tax: tax,
      finalTotal: finalTotal,
      profit: profit,
      customerPhone: customerPhone,
      timestamp: new Date().toISOString(),
      type: 'digital',
      shopId: currentShopId,
      shopName: currentShop.name,
      soldBy: currentUser.name,
      userId: currentUser.id
    };

    // Update inventory and track sales
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.id === product.id);
      if (cartItem) {
        return { 
          ...product, 
          stock: product.stock - cartItem.quantity,
          totalSold: product.totalSold + cartItem.quantity
        };
      }
      return product;
    });

    setProducts(updatedProducts);
    setSales([...sales, sale]);
    
    // Send WhatsApp notification
    sendSaleNotification(sale);
    
    // Clear cart and show success
    setCart([]);
    setCustomerPhone('');
    
    addNotification(`Sale completed! Receipt: ${receiptCode}`, 'success');
    
    // Check for low stock items
    checkLowStock(updatedProducts);
  };

  // Send sale notification to WhatsApp
  const sendSaleNotification = (sale) => {
    const activeNumbers = currentShop.whatsappNumbers.filter(w => w.isActive);
    
    const itemsList = sale.items.map(item => 
      `${item.name} x${item.quantity} - ${currentShop.currency}${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');

    const message = `
🛍️ *NEW SALE - ${sale.code}*
🏪 *${currentShop.name}*
👤 *Sold by: ${sale.soldBy}*
━━━━━━━━━━━━━━━━━━
${itemsList}
━━━━━━━━━━━━━━━━━━
💰 *Subtotal: ${currentShop.currency}${sale.total.toFixed(2)}*
📊 *Tax (${currentShop.taxRate}%): ${currentShop.currency}${sale.tax.toFixed(2)}*
💵 *Total: ${currentShop.currency}${sale.finalTotal.toFixed(2)}*
🎯 *Profit: ${currentShop.currency}${sale.profit.toFixed(2)}*
📱 ${sale.customerPhone ? `Customer: ${sale.customerPhone}` : 'Walk-in Customer'}
⏰ ${new Date(sale.timestamp).toLocaleString()}
    `.trim();

    // Send to all active WhatsApp numbers
    activeNumbers.forEach(whatsapp => {
      console.log(`📱 Sale notification to ${whatsapp.name} (${whatsapp.number}):`, message);
    });

    // Send to customer if number provided
    if (sale.customerPhone) {
      console.log(`📱 Sale receipt to customer (${sale.customerPhone}):`, message);
    }

    addNotification(`📱 Receipt sent to ${activeNumbers.length} WhatsApp numbers`, 'info');
  };

  // Check low stock
  const checkLowStock = (productList) => {
    const lowStockItems = productList.filter(p => p.stock < 10);
    lowStockItems.forEach(product => {
      addNotification(`⚠️ Low stock: ${product.name} (${product.stock} left)`, 'warning');
    });
  };

  // Add notification
  const addNotification = (message, type) => {
    const notification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date()
    };
    
    setNotifications(prev => [notification, ...prev.slice(0, 4)]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  };

  // Shop management functions (same as before)
  const updateShop = (updatedShop) => {
    if (!hasPermission('settings')) {
      addNotification('You do not have permission to edit shop settings', 'error');
      return;
    }
    
    setShops(shops.map(shop => 
      shop.id === updatedShop.id ? updatedShop : shop
    ));
    setEditingShop(null);
    addNotification('Shop updated successfully!', 'success');
  };

  const addWhatsappNumber = () => {
    if (!hasPermission('settings')) {
      addNotification('You do not have permission to manage WhatsApp numbers', 'error');
      return;
    }

    if (!newWhatsappNumber.number || !newWhatsappNumber.name) {
      addNotification('Please enter both number and name', 'error');
      return;
    }

    const updatedShop = {
      ...currentShop,
      whatsappNumbers: [
        ...currentShop.whatsappNumbers,
        {
          id: Date.now(),
          number: newWhatsappNumber.number,
          name: newWhatsappNumber.name,
          isActive: true
        }
      ]
    };

    updateShop(updatedShop);
    setNewWhatsappNumber({ number: '', name: '' });
  };

  // Get sales analytics for current shop
  const getSalesAnalytics = () => {
    const shopSales = sales.filter(sale => sale.shopId === currentShopId);
    const totalRevenue = shopSales.reduce((sum, sale) => sum + sale.finalTotal, 0);
    const totalProfit = shopSales.reduce((sum, sale) => sum + sale.profit, 0);
    const totalSales = shopSales.length;
    
    return { totalRevenue, totalProfit, totalSales };
  };

  // Filter products by search
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const analytics = getSalesAnalytics();

  // ---- Helpers for the Inventory, Sales, Analytics, Shops, Users and Settings tabs ----
  const money = (value) => `${currentShop.currency}${Number(value || 0).toFixed(2)}`;
  const shopSales = sales
    .filter(sale => sale.shopId === currentShopId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const stockStatus = (stock) => (stock === 0 ? 'out-of-stock' : stock < 10 ? 'low-stock' : 'in-stock');
  const stockLabel = (stock) => (stock === 0 ? 'Out of stock' : stock < 10 ? 'Low stock' : 'In stock');
  const stockValue = products.reduce((sum, p) => sum + p.costPrice * p.stock, 0);

  // Units sold per product, from recorded sales
  const productSales = Object.values(
    shopSales.reduce((acc, sale) => {
      sale.items.forEach(item => {
        const row = acc[item.sku] || { name: item.name, sku: item.sku, quantity: 0, revenue: 0, profit: 0 };
        row.quantity += item.quantity;
        row.revenue += item.price * item.quantity;
        row.profit += (item.price - item.costPrice) * item.quantity;
        acc[item.sku] = row;
      });
      return acc;
    }, {})
  ).sort((a, b) => b.revenue - a.revenue);

  // Sales per staff member
  const staffSales = Object.values(
    shopSales.reduce((acc, sale) => {
      const row = acc[sale.soldBy] || { name: sale.soldBy, count: 0, revenue: 0 };
      row.count += 1;
      row.revenue += sale.finalTotal;
      acc[sale.soldBy] = row;
      return acc;
    }, {})
  ).sort((a, b) => b.revenue - a.revenue);

  const startRestock = (product) => {
    setInventoryReceiving({
      show: true,
      productCode: product.sku,
      productName: product.name,
      quantity: '',
      costPrice: product.costPrice.toString(),
      sellingPrice: product.price.toString(),
      category: product.category,
      barcode: product.barcode
    });
    setActiveTab('receiving');
  };

  const toggleWhatsappNumber = (numberId) => {
    if (!hasPermission('settings')) return;
    updateShop({
      ...currentShop,
      whatsappNumbers: currentShop.whatsappNumbers.map(w =>
        w.id === numberId ? { ...w, isActive: !w.isActive } : w
      )
    });
  };

  const removeWhatsappNumber = (numberId) => {
    if (!hasPermission('settings')) return;
    updateShop({
      ...currentShop,
      whatsappNumbers: currentShop.whatsappNumbers.filter(w => w.id !== numberId)
    });
  };

  const toggleUserActive = (userId) => {
    if (!hasPermission('settings')) return;
    if (currentUser && userId === currentUser.id) {
      addNotification('You cannot deactivate your own account', 'error');
      return;
    }
    setUsers(users.map(u => (u.id === userId ? { ...u, isActive: !u.isActive } : u)));
    const user = users.find(u => u.id === userId);
    addNotification(`${user.name} ${user.isActive ? 'deactivated' : 'activated'}`, 'info');
  };

  const exportSalesCSV = () => {
    const header = ['Receipt', 'Date', 'Shop', 'Sold by', 'Items', 'Subtotal', 'Tax', 'Total', 'Profit', 'Customer'];
    const rows = shopSales.map(sale => [
      sale.code,
      new Date(sale.timestamp).toLocaleString(),
      sale.shopName,
      sale.soldBy,
      sale.items.map(i => `${i.name} x${i.quantity}`).join('; '),
      sale.total.toFixed(2),
      sale.tax.toFixed(2),
      sale.finalTotal.toFixed(2),
      sale.profit.toFixed(2),
      sale.customerPhone || 'Walk-in'
    ]);
    const csv = [header, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentShop.name.replace(/\s+/g, '-')}-sales.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addNotification(`Exported ${rows.length} sales`, 'success');
  };

  // Login Form (same as before)
  if (showLogin || !currentUser) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="logo">🏪</div>
            <h1>Ghana POS System</h1>
            <p>Please login to continue</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  placeholder="Enter your password"
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="login-btn">
              <LogIn size={20} />
              Sign In
            </button>
          </form>

          <div className="demo-accounts">
            <h3>Demo Accounts:</h3>
            <div className="account-list">
              {users.map(user => (
                <div key={user.id} className="account-item">
                  <strong>{user.name}</strong>
                  <span>Role: {user.role}</span>
                  <span>Username: {user.username}</span>
                  <span>Password: {user.password}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Notifications */}
      <div className="notifications-container">
        {notifications.map(notification => (
          <div key={notification.id} className={`notification ${notification.type}`}>
            <div className="notification-content">
              {notification.type === 'success' && <CheckCircle size={16} />}
              {notification.type === 'error' && <AlertTriangle size={16} />}
              {notification.type === 'warning' && <AlertTriangle size={16} />}
              {notification.type === 'info' && <Smartphone size={16} />}
              <span>{notification.message}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Barcode Scanner Modal */}
      {barcodeScanner.show && (
        <div className="scanner-modal">
          <div className="scanner-content">
            <div className="scanner-header">
              <h3>
                <Scan size={24} />
                Barcode Scanner - {barcodeScanner.mode === 'checkout' ? 'Checkout' : 'Inventory'}
              </h3>
              <button 
                onClick={() => setBarcodeScanner({ show: false, mode: 'checkout', scannedData: '' })}
                className="close-btn"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="scanner-view">
              {scanning ? (
                <div className="scanning-animation">
                  <div className="scan-line"></div>
                  <p>Scanning barcode...</p>
                </div>
              ) : (
                <div className="scan-result">
                  <Barcode size={48} />
                  <h4>Barcode Scanned!</h4>
                  <p>Code: {barcodeScanner.scannedData}</p>
                  <p>Processing product...</p>
                </div>
              )}
            </div>
            
            <div className="scanner-actions">
              <button 
                onClick={() => simulateBarcodeScan(barcodeScanner.mode)}
                className="btn-primary"
              >
                <Scan size={16} />
                Scan Again
              </button>
              <button 
                onClick={() => setBarcodeScanner({ show: false, mode: 'checkout', scannedData: '' })}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Receiving Modal */}
      {inventoryReceiving.show && (
        <div className="inventory-modal">
          <div className="inventory-content">
            <div className="inventory-header">
              <h3>
                <Truck size={24} />
                Receive Inventory
              </h3>
              <button 
                onClick={() => setInventoryReceiving({ ...inventoryReceiving, show: false })}
                className="close-btn"
              >
                <X size={20} />
              </button>
            </div>

            <div className="inventory-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Product Code/SKU/Name</label>
                  <div className="input-with-action">
                    <input
                      type="text"
                      value={inventoryReceiving.productCode}
                      onChange={(e) => setInventoryReceiving({...inventoryReceiving, productCode: e.target.value})}
                      placeholder="Enter product code, SKU, or name"
                    />
                    <button 
                      onClick={() => simulateBarcodeScan('inventory')}
                      className="scan-btn"
                    >
                      <Scan size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Quantity</label>
                  <input
                    type="number"
                    value={inventoryReceiving.quantity}
                    onChange={(e) => setInventoryReceiving({...inventoryReceiving, quantity: e.target.value})}
                    placeholder="Number of units"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Product Name (Auto-filled)</label>
                  <input
                    type="text"
                    value={inventoryReceiving.productName}
                    onChange={(e) => setInventoryReceiving({...inventoryReceiving, productName: e.target.value})}
                    placeholder="Product name will auto-fill"
                  />
                </div>
                
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={inventoryReceiving.category}
                    onChange={(e) => setInventoryReceiving({...inventoryReceiving, category: e.target.value})}
                  >
                    <option value="">Select Category</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Food">Food</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Household">Household</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Cost Price (GH₵)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={inventoryReceiving.costPrice}
                    onChange={(e) => setInventoryReceiving({...inventoryReceiving, costPrice: e.target.value})}
                    placeholder="Cost per unit"
                  />
                </div>
                
                <div className="form-group">
                  <label>Selling Price (GH₵)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={inventoryReceiving.sellingPrice}
                    onChange={(e) => setInventoryReceiving({...inventoryReceiving, sellingPrice: e.target.value})}
                    placeholder="Selling price per unit"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Barcode (Optional)</label>
                <input
                  type="text"
                  value={inventoryReceiving.barcode}
                  onChange={(e) => setInventoryReceiving({...inventoryReceiving, barcode: e.target.value})}
                  placeholder="Barcode number"
                />
              </div>
            </div>

            <div className="inventory-actions">
              <button onClick={receiveInventory} className="btn-primary large">
                <PackageOpen size={20} />
                Receive Inventory & Notify Owner
              </button>
              <button 
                onClick={() => setInventoryReceiving({ ...inventoryReceiving, show: false })}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>

            {/* Quick Inventory Actions */}
            <div className="quick-inventory">
              <h4>Quick Restock</h4>
              <div className="quick-buttons">
                <button onClick={() => quickInventoryAdd('COKE-500', 10)}>
                  +10 Coca Cola
                </button>
                <button onClick={() => quickInventoryAdd('VOLT-750', 10)}>
                  +10 Voltic Water
                </button>
                <button onClick={() => quickInventoryAdd('INDO-CHK', 20)}>
                  +20 Indomie
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-brand">
            <div className="logo">🏪</div>
            <div>
              <h1>Multi-Shop POS System</h1>
              <p>Ghana Business Management</p>
            </div>
          </div>
          
          <div className="header-controls">
            {/* Shop Selector */}
            {hasPermission('settings') && (
              <div className="shop-selector">
                <Store size={16} />
                <select 
                  value={currentShopId} 
                  onChange={(e) => setCurrentShopId(Number(e.target.value))}
                  className="shop-dropdown"
                >
                  {shops.map(shop => (
                    <option key={shop.id} value={shop.id}>
                      {shop.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            <div className="header-stats">
              <div className="stat">
                <span className="stat-value">{currentShop.currency}{analytics.totalRevenue.toFixed(2)}</span>
                <span className="stat-label">Revenue</span>
              </div>
              <div className="stat">
                <span className="stat-value">{analytics.totalSales}</span>
                <span className="stat-label">Sales</span>
              </div>
              
              {/* User Menu with Role Switching */}
              <div className="user-menu">
                <div className="user-info">
                  <User size={16} />
                  <div className="user-details">
                    <strong>{currentUser.name}</strong>
                    <span className="user-role">{currentUser.role}</span>
                  </div>
                </div>
                
                {/* Role Switch Dropdown (Admin only) */}
                {currentUser.role === 'admin' && (
                  <div className="role-switcher">
                    <select 
                      value={currentUser.id}
                      onChange={(e) => switchUser(Number(e.target.value))}
                      className="role-dropdown"
                    >
                      {users.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.name} ({user.role})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <button onClick={handleLogout} className="logout-btn">
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs - Role-based access */}
      <nav className="app-nav">
        <div className="nav-content">
          {[
            { id: 'pos', icon: ShoppingCart, label: 'Point of Sale', permission: 'sales' },
            { id: 'inventory', icon: Package, label: 'Inventory', permission: 'inventory' },
            { id: 'receiving', icon: Truck, label: 'Receive Stock', permission: 'inventory' },
            { id: 'sales', icon: History, label: 'Sales History', permission: 'reports' },
            { id: 'analytics', icon: BarChart3, label: 'Analytics', permission: 'reports' },
            { id: 'shops', icon: Store, label: 'Shops', permission: 'settings' },
            { id: 'users', icon: Users, label: 'Users', permission: 'settings' },
            { id: 'settings', icon: Settings, label: 'Settings', permission: 'settings' }
          ]
          .filter(tab => hasPermission(tab.permission))
          .map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            >
              <tab.icon size={20} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="app-main">
        {/* POS Tab */}
        {activeTab === 'pos' && (
          <div className="pos-container">
            {/* Products Section */}
            <div className="products-section">
              <div className="section-header">
                <div>
                  <h2>Products - {currentShop.name}</h2>
                  <p className="shop-location">
                    <MapPin size={14} />
                    {currentShop.location}
                  </p>
                </div>
                <div className="search-box">
                  <Search className="search-icon" size={20} />
                  <input
                    type="text"
                    placeholder="Search products by name, SKU, or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
              </div>

              {/* Scanner Button */}
              <div className="scanner-section">
                <button 
                  onClick={() => simulateBarcodeScan('checkout')}
                  className="scanner-btn"
                >
                  <Scan size={20} />
                  Scan Barcode
                </button>
                <div className="scanner-info">
                  <small>Click to simulate barcode scanning for checkout</small>
                </div>
              </div>

              <div className="products-grid">
                {filteredProducts.map(product => (
                  <div key={product.id} className="product-card">
                    <div className="product-badge">
                      <span className={`stock-indicator ${product.stock < 10 ? 'low' : product.stock < 20 ? 'medium' : 'high'}`}>
                        {product.stock} left
                      </span>
                    </div>
                    <div className="product-info">
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-sku">
                        <Barcode size={12} />
                        {product.sku} • {product.category}
                      </p>
                      <div className="product-price">
                        <span className="price">{currentShop.currency}{product.price.toFixed(2)}</span>
                        {hasPermission('reports') && (
                          <span className="cost">Cost: {currentShop.currency}{product.costPrice.toFixed(2)}</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock === 0}
                      className={`add-to-cart-btn ${product.stock === 0 ? 'disabled' : ''}`}
                    >
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart Section */}
            <div className="cart-section">
              <div className="cart-header">
                <h2>Current Sale - {currentShop.name}</h2>
                <div className="cart-summary">
                  <span>{cart.length} items</span>
                  <span>{currentShop.currency}{calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              {cart.length === 0 ? (
                <div className="empty-cart">
                  <ShoppingCart size={48} />
                  <p>Your cart is empty</p>
                  <span>Add products from the list or scan barcodes</span>
                </div>
              ) : (
                <>
                  <div className="cart-items">
                    {cart.map(item => (
                      <div key={item.id} className="cart-item">
                        <div className="item-info">
                          <h4>{item.name}</h4>
                          <p>{currentShop.currency}{item.price.toFixed(2)} each</p>
                          <small>SKU: {item.sku}</small>
                        </div>
                        <div className="item-controls">
                          <div className="quantity-controls">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="quantity-btn"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="quantity">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="quantity-btn"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                          <div className="item-total">
                            <span>{currentShop.currency}{(item.price * item.quantity).toFixed(2)}</span>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="remove-btn"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="cart-totals">
                    <div className="total-row">
                      <span>Subtotal:</span>
                      <span>{currentShop.currency}{calculateTotal().toFixed(2)}</span>
                    </div>
                    <div className="total-row">
                      <span>Tax ({currentShop.taxRate}%):</span>
                      <span>{currentShop.currency}{calculateTax().toFixed(2)}</span>
                    </div>
                    {hasPermission('reports') && (
                      <div className="total-row profit">
                        <span>Profit:</span>
                        <span>{currentShop.currency}{calculateProfit().toFixed(2)}</span>
                      </div>
                    )}
                    <div className="total-row grand-total">
                      <span>Total:</span>
                      <span>{currentShop.currency}{calculateFinalTotal().toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="checkout-section">
                    <div className="customer-input">
                      <Smartphone size={20} />
                      <input
                        type="tel"
                        placeholder="Customer WhatsApp number (optional)"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="customer-phone-input"
                      />
                    </div>
                    
                    <div className="whatsapp-info">
                      <small>
                        Receipt will be sent to {currentShop.whatsappNumbers.filter(w => w.isActive).length} active WhatsApp numbers
                      </small>
                    </div>
                    
                    <button
                      onClick={processSale}
                      className="checkout-btn"
                    >
                      <Send size={20} />
                      Complete Sale & Auto-Send WhatsApp
                    </button>
                    
                    <div className="sale-by-info">
                      <small>Sale will be recorded under: <strong>{currentUser.name}</strong></small>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Inventory Receiving Tab */}
        {activeTab === 'receiving' && hasPermission('inventory') && (
          <div className="receiving-tab">
            <div className="section-card">
              <div className="receiving-header">
                <h2>
                  <Truck size={24} />
                  Receive Inventory
                </h2>
                <p>Add new stock or update existing products</p>
                
                <button 
                  onClick={() => setInventoryReceiving({ ...inventoryReceiving, show: true })}
                  className="btn-primary large"
                >
                  <PackageOpen size={20} />
                  Open Inventory Form
                </button>
              </div>

              {/* Quick Stats */}
              <div className="inventory-stats">
                <div className="inventory-stat">
                  <Package size={24} />
                  <div>
                    <span className="stat-number">{products.length}</span>
                    <span className="stat-label">Total Products</span>
                  </div>
                </div>
                <div className="inventory-stat">
                  <AlertTriangle size={24} />
                  <div>
                    <span className="stat-number">{products.filter(p => p.stock < 10).length}</span>
                    <span className="stat-label">Low Stock</span>
                  </div>
                </div>
                <div className="inventory-stat">
                  <PackageOpen size={24} />
                  <div>
                    <span className="stat-number">{inventoryHistory.length}</span>
                    <span className="stat-label">Receipts Today</span>
                  </div>
                </div>
              </div>

              {/* Recent Inventory History */}
              <div className="inventory-history">
                <h3>Recent Inventory Receipts</h3>
                {inventoryHistory.length === 0 ? (
                  <div className="empty-history">
                    <PackageOpen size={48} />
                    <p>No inventory receipts yet</p>
                    <span>Start by receiving new inventory</span>
                  </div>
                ) : (
                  <div className="history-list">
                    {inventoryHistory.slice(0, 10).map(record => (
                      <div key={record.id} className="history-item">
                        <div className="history-info">
                          <strong>{record.productName}</strong>
                          <span>Code: {record.productCode}</span>
                          <span>Quantity: +{record.quantity}</span>
                        </div>
                        <div className="history-meta">
                          <span className={`type-badge ${record.type}`}>
                            {record.type.replace('_', ' ')}
                          </span>
                          <span>{new Date(record.timestamp).toLocaleString()}</span>
                          <span>By: {record.receivedBy}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Inventory Tab */}
        {activeTab === 'inventory' && hasPermission('inventory') && (
          <div className="section-card">
            <div className="tab-title-row">
              <div>
                <h2><Package size={24} /> Inventory - {currentShop.name}</h2>
                <p>{products.length} products · {products.filter(p => p.stock < 10).length} low on stock · stock value {money(stockValue)} at cost</p>
              </div>
              <button onClick={() => { setInventoryReceiving({ ...inventoryReceiving, show: true }); setActiveTab('receiving'); }} className="edit-btn">
                <Truck size={16} /> Receive Stock
              </button>
            </div>

            <div className="search-box tab-search">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Search products by name, SKU, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="inventory-table">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Cost</th>
                    <th>Price</th>
                    <th>Margin</th>
                    <th>In stock</th>
                    <th>Received / Sold</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product.id}>
                      <td>
                        <div className="product-cell">{product.name}</div>
                        <div className="product-stock"><Barcode size={12} /> {product.sku} · {product.barcode}</div>
                      </td>
                      <td>{product.category}</td>
                      <td>{money(product.costPrice)}</td>
                      <td>{money(product.price)}</td>
                      <td>{product.price > 0 ? Math.round(((product.price - product.costPrice) / product.price) * 100) : 0}%</td>
                      <td>
                        <strong>{product.stock}</strong>{' '}
                        <span className={`status-badge ${stockStatus(product.stock)}`}>{stockLabel(product.stock)}</span>
                      </td>
                      <td className="product-stock">{product.totalReceived} / {product.totalSold}</td>
                      <td>
                        <div className="row-actions">
                          <button onClick={() => quickInventoryAdd(product.sku, 10)} className="btn-small primary" title="Add 10 units">
                            <Plus size={16} /> 10
                          </button>
                          <button onClick={() => startRestock(product)} className="btn-small secondary" title="Receive stock for this product">
                            <Edit size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredProducts.length === 0 && (
                <div className="empty-sales"><Package size={48} /><p>No products match "{searchTerm}"</p></div>
              )}
            </div>
          </div>
        )}

        {/* Sales History Tab */}
        {activeTab === 'sales' && hasPermission('reports') && (
          <div className="section-card">
            <div className="tab-title-row">
              <div>
                <h2><History size={24} /> Sales History - {currentShop.name}</h2>
                <p>Every sale, who made it, and what was sent on WhatsApp.</p>
              </div>
              <button onClick={exportSalesCSV} className="edit-btn" disabled={shopSales.length === 0}>
                <Download size={16} /> Export CSV
              </button>
            </div>

            <div className="sales-stats">
              <div className="sales-stat">
                <span className="sales-number">{analytics.totalSales}</span>
                <span className="sales-label">Sales</span>
              </div>
              <div className="sales-stat">
                <span className="sales-number">{money(analytics.totalRevenue)}</span>
                <span className="sales-label">Revenue (incl. tax)</span>
              </div>
              <div className="sales-stat">
                <span className="sales-number">{money(analytics.totalProfit)}</span>
                <span className="sales-label">Profit</span>
              </div>
            </div>

            {shopSales.length === 0 ? (
              <div className="empty-sales">
                <History size={48} />
                <p>No sales yet</p>
                <span>Completed sales from the Point of Sale tab appear here.</span>
              </div>
            ) : (
              <div className="sales-list">
                {shopSales.map(sale => (
                  <div key={sale.id} className="sale-item">
                    <div className="sale-header">
                      <div className="sale-info">
                        <strong>{sale.code}</strong>
                        <span>{new Date(sale.timestamp).toLocaleString()} · Sold by {sale.soldBy}</span>
                      </div>
                      <div className="sale-amount">
                        <span className="sale-total">{money(sale.finalTotal)}</span>
                        {hasPermission('reports') && <span className="sale-profit">Profit {money(sale.profit)}</span>}
                      </div>
                    </div>
                    <div className="sale-items">
                      {sale.items.map(item => (
                        <span key={item.sku} className="sale-item-tag">{item.name} ×{item.quantity}</span>
                      ))}
                    </div>
                    <div className="sale-customer">
                      <Smartphone size={14} />
                      {sale.customerPhone ? `Receipt sent to ${sale.customerPhone}` : 'Walk-in customer'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && hasPermission('reports') && (
          <div className="section-card">
            <h2><BarChart3 size={24} /> Analytics - {currentShop.name}</h2>
            <p>How the shop is doing, which products earn the most, and what needs restocking.</p>

            <div className="analytics-grid">
              <div className="analytics-card revenue">
                <Calculator size={32} />
                <div>
                  <span className="analytics-value">{money(analytics.totalRevenue)}</span>
                  <span className="analytics-label">Total revenue</span>
                </div>
              </div>
              <div className="analytics-card profit">
                <CheckCircle size={32} />
                <div>
                  <span className="analytics-value">{money(analytics.totalProfit)}</span>
                  <span className="analytics-label">
                    Total profit{analytics.totalRevenue > 0 ? ` · ${Math.round((analytics.totalProfit / analytics.totalRevenue) * 100)}% margin` : ''}
                  </span>
                </div>
              </div>
              <div className="analytics-card sales">
                <ShoppingCart size={32} />
                <div>
                  <span className="analytics-value">{analytics.totalSales}</span>
                  <span className="analytics-label">
                    Sales{analytics.totalSales > 0 ? ` · avg ${money(analytics.totalRevenue / analytics.totalSales)}` : ''}
                  </span>
                </div>
              </div>
              <div className="analytics-card products">
                <Package size={32} />
                <div>
                  <span className="analytics-value">{money(stockValue)}</span>
                  <span className="analytics-label">Stock value at cost · {products.reduce((s, p) => s + p.stock, 0)} units</span>
                </div>
              </div>
            </div>

            <div className="analytics-columns">
              <div className="top-products">
                <h3>Top products</h3>
                {productSales.length === 0 ? (
                  <p>No sales yet.</p>
                ) : (
                  <div className="product-ranking">
                    {productSales.map((row, index) => (
                      <div key={row.sku} className="ranked-product">
                        <span className="rank">#{index + 1}</span>
                        <div className="ranked-main">
                          <strong>{row.name}</strong>
                          <div className="bar"><div style={{ width: `${(row.revenue / productSales[0].revenue) * 100}%` }} /></div>
                        </div>
                        <div className="ranked-figures">
                          <strong>{money(row.revenue)}</strong>
                          <span>{row.quantity} sold · {money(row.profit)} profit</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="top-products">
                <h3>Sales by staff</h3>
                {staffSales.length === 0 ? (
                  <p>No sales yet.</p>
                ) : (
                  <div className="product-ranking">
                    {staffSales.map(row => (
                      <div key={row.name} className="ranked-product">
                        <span className="rank"><User size={18} /></span>
                        <div className="ranked-main"><strong>{row.name}</strong></div>
                        <div className="ranked-figures">
                          <strong>{money(row.revenue)}</strong>
                          <span>{row.count} sale{row.count === 1 ? '' : 's'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <h3 className="subhead">Restock soon</h3>
                {products.filter(p => p.stock < 40).length === 0 ? (
                  <p>All products are well stocked.</p>
                ) : (
                  <div className="product-ranking">
                    {[...products].filter(p => p.stock < 40).sort((a, b) => a.stock - b.stock).map(p => (
                      <div key={p.id} className="ranked-product">
                        <span className="rank"><AlertTriangle size={18} /></span>
                        <div className="ranked-main"><strong>{p.name}</strong></div>
                        <div className="ranked-figures">
                          <span className={`status-badge ${stockStatus(p.stock)}`}>{p.stock} left</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {shops.length > 1 && (
              <div className="all-shops">
                <h3>All shops</h3>
                <div className="inventory-table">
                  <table>
                    <thead>
                      <tr><th>Shop</th><th>Sales</th><th>Revenue</th><th>Profit</th></tr>
                    </thead>
                    <tbody>
                      {shops.map(shop => {
                        const list = sales.filter(s => s.shopId === shop.id);
                        return (
                          <tr key={shop.id}>
                            <td className="product-cell">{shop.name}{shop.id === currentShopId && <span className="current-badge inline">Current</span>}</td>
                            <td>{list.length}</td>
                            <td>{shop.currency}{list.reduce((s, x) => s + x.finalTotal, 0).toFixed(2)}</td>
                            <td>{shop.currency}{list.reduce((s, x) => s + x.profit, 0).toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Shops Tab */}
        {activeTab === 'shops' && hasPermission('settings') && (
          <div className="section-card shops-tab">
            <h2><Store size={24} /> Shops</h2>
            <p>Run several branches from one system. Click a shop to switch to it.</p>

            <div className="shops-grid">
              {shops.map(shop => (
                <div
                  key={shop.id}
                  className={`shop-card ${shop.id === currentShopId ? 'active' : ''}`}
                  onClick={() => setCurrentShopId(shop.id)}
                >
                  <div className="shop-card-header">
                    <Store size={20} />
                    <h4>{shop.name}</h4>
                    {shop.id === currentShopId && <span className="current-badge">Current</span>}
                  </div>
                  <div className="shop-card-body">
                    <p><MapPin size={14} /> {shop.location}</p>
                    <p><Phone size={14} /> {shop.phone}</p>
                    <p><User size={14} /> {shop.ownerName}</p>
                    <p><Smartphone size={14} /> {shop.whatsappNumbers.filter(w => w.isActive).length} WhatsApp numbers get receipts</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="shop-details">
              <div className="tab-title-row">
                <h3>{currentShop.name} details</h3>
                {editingShop ? null : (
                  <button onClick={() => setEditingShop({ ...currentShop })} className="edit-btn">
                    <Edit size={16} /> Edit
                  </button>
                )}
              </div>
              {editingShop ? (
                <div className="edit-shop-form">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Shop name</label>
                      <input value={editingShop.name} onChange={(e) => setEditingShop({ ...editingShop, name: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Location</label>
                      <input value={editingShop.location} onChange={(e) => setEditingShop({ ...editingShop, location: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Phone</label>
                      <input value={editingShop.phone} onChange={(e) => setEditingShop({ ...editingShop, phone: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Tax rate (%)</label>
                      <input type="number" min="0" max="100" step="0.5" value={editingShop.taxRate}
                        onChange={(e) => setEditingShop({ ...editingShop, taxRate: parseFloat(e.target.value) || 0 })} />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button onClick={() => updateShop(editingShop)} className="edit-btn"><Save size={16} /> Save</button>
                    <button onClick={() => setEditingShop(null)} className="btn-secondary"><X size={16} /> Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="info-grid">
                  <div className="info-item"><MapPin size={16} /> {currentShop.location}</div>
                  <div className="info-item"><Phone size={16} /> {currentShop.phone}</div>
                  <div className="info-item"><User size={16} /> Owner: {currentShop.ownerName}</div>
                  <div className="info-item"><Calculator size={16} /> Tax: {currentShop.taxRate}% · Currency: {currentShop.currency}</div>
                </div>
              )}
            </div>

            <div className="whatsapp-management">
              <h3><Smartphone size={20} /> WhatsApp receipt numbers</h3>
              <p>Every sale and stock delivery is sent to the active numbers.</p>
              <div className="whatsapp-list">
                {currentShop.whatsappNumbers.map(w => (
                  <div key={w.id} className="whatsapp-item">
                    <div>
                      <strong>{w.name}</strong>
                      <div className="product-stock">{w.number}</div>
                    </div>
                    <div className="whatsapp-controls">
                      <span className={`status-badge ${w.isActive ? 'active' : 'inactive'}`}>{w.isActive ? 'Active' : 'Paused'}</span>
                      <button onClick={() => toggleWhatsappNumber(w.id)} className="btn-small secondary">
                        {w.isActive ? 'Pause' : 'Resume'}
                      </button>
                      <button onClick={() => removeWhatsappNumber(w.id)} className="btn-small danger" title="Remove number">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="add-whatsapp-form">
                <input
                  placeholder="Name (e.g. Supervisor)"
                  value={newWhatsappNumber.name}
                  onChange={(e) => setNewWhatsappNumber({ ...newWhatsappNumber, name: e.target.value })}
                />
                <input
                  placeholder="WhatsApp number (e.g. +233...)"
                  value={newWhatsappNumber.number}
                  onChange={(e) => setNewWhatsappNumber({ ...newWhatsappNumber, number: e.target.value })}
                />
                <button onClick={addWhatsappNumber} className="edit-btn"><Plus size={16} /> Add</button>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && hasPermission('settings') && (
          <div className="section-card users-tab">
            <h2><Users size={24} /> Users & roles</h2>
            <p>Each person signs in with their own account. What they can see depends on their role.</p>

            {users.map(user => (
              <div key={user.id} className="user-card">
                <div className="user-avatar"><User size={24} /></div>
                <div className="user-details">
                  <h4>{user.name}</h4>
                  <div className="user-meta">
                    <span className={`role-badge ${user.role}`}>{user.role}</span>
                    <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>{user.isActive ? 'Active' : 'Inactive'}</span>
                    <span className="user-username">@{user.username}</span>
                    <span className="user-phone"><Phone size={12} /> {user.phone}</span>
                    <span className="user-phone"><Store size={12} /> {(shops.find(s => s.id === user.shopId) || {}).name}</span>
                  </div>
                  <div className="user-permissions">
                    <strong>Can use:</strong>
                    <div className="methods left">
                      {(user.role === 'admin' || user.permissions.includes('all')
                        ? ['Everything']
                        : user.permissions.map(p => ({ sales: 'Point of Sale', inventory: 'Inventory', reports: 'Sales & Analytics', settings: 'Settings' }[p] || p))
                      ).map(label => <span key={label} className="permission-tag">{label}</span>)}
                    </div>
                  </div>
                </div>
                <div className="user-actions">
                  {currentUser.id !== user.id && (
                    <>
                      <button onClick={() => switchUser(user.id)} className="btn-secondary" disabled={!user.isActive}>
                        <LogIn size={16} /> View as
                      </button>
                      <button onClick={() => toggleUserActive(user.id)} className="btn-small secondary">
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </>
                  )}
                  {currentUser.id === user.id && <span className="current-badge">You</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && hasPermission('settings') && (
          <div className="section-card">
            <h2><Settings size={24} /> Settings</h2>
            <p>Settings for {currentShop.name}.</p>

            <div className="settings-grid">
              <div className="setting-item">
                <h4><Calculator size={18} /> Tax & currency</h4>
                <p>Tax is added to every sale and shown on the WhatsApp receipt.</p>
                <div className="info-grid">
                  <div className="info-item">Tax rate: <strong>{currentShop.taxRate}%</strong></div>
                  <div className="info-item">Currency: <strong>{currentShop.currency}</strong></div>
                </div>
              </div>

              <div className="setting-item">
                <h4><Smartphone size={18} /> WhatsApp receipts</h4>
                <p>Receipts and stock updates go to {currentShop.whatsappNumbers.filter(w => w.isActive).length} active numbers. Customers can also get their own receipt.</p>
                <button onClick={() => setActiveTab('shops')} className="edit-btn"><Edit size={16} /> Manage numbers</button>
              </div>

              <div className="setting-item">
                <h4>Payment methods</h4>
                <p>Accepted at the counter.</p>
                <div className="methods left">
                  <span className="method-tag">Cash</span>
                  <span className="method-tag">MTN MoMo</span>
                  <span className="method-tag">Telecel Cash</span>
                  <span className="method-tag">AirtelTigo Money</span>
                  <span className="method-tag">Card</span>
                </div>
              </div>

              <div className="setting-item">
                <h4><AlertTriangle size={18} /> Low-stock alerts</h4>
                <p>You get an alert when a product drops below 10 units.</p>
                <div className="info-grid">
                  <div className="info-item">Low now: <strong>{products.filter(p => p.stock < 10).length} products</strong></div>
                </div>
              </div>

              <div className="setting-item">
                <h4><Download size={18} /> Export data</h4>
                <p>Download this shop's sales as a spreadsheet (CSV) for your accountant.</p>
                <button onClick={exportSalesCSV} className="edit-btn" disabled={shopSales.length === 0}>
                  <Download size={16} /> Export sales
                </button>
              </div>

              <div className="setting-item">
                <h4><Shield size={18} /> Your account</h4>
                <p>Signed in as {currentUser.name} ({currentUser.role}).</p>
                <button onClick={handleLogout} className="btn-secondary"><LogOut size={16} /> Sign out</button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default WhatsAppPOSSystem;