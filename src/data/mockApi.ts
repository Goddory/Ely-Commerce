type MockProduct = {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  description: string;
  imageUrl: string;
  stock: number;
  isNew: boolean;
  categoryId: string;
  colorOptions: string;
  sizeOptions: string;
  averageRating: number;
  reviewsCount: number;
  images: { id: string; imageUrl: string; displayOrder: number }[];
};

type MockCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
};

type MockOrderItemInput = {
  productId: string;
  quantity: number;
  color?: string;
  size?: string;
};

type MockOrder = {
  id: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  totalAmount: number;
  orderDate: string;
  status: string;
  paymentMethod: string;
  orderItems: {
    id: string;
    productId: string;
    quantity: number;
    price: number;
    color?: string;
    size?: string;
    product?: {
      name: string;
      imageUrl: string;
    };
  }[];
};

type MockUser = {
  id: string;
  username: string;
  email: string;
  role: string;
  password: string;
};

const categories: MockCategory[] = [
  {
    id: "ao-thun",
    name: "Áo thun",
    slug: "ao-thun",
    description: "Những mẫu áo thun dễ mặc mỗi ngày.",
    imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "ao-khoac",
    name: "Áo khoác",
    slug: "ao-khoac",
    description: "Layer ấm áp, gọn gàng và hiện đại.",
    imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "quan-jean",
    name: "Quần jean",
    slug: "quan-jean",
    description: "Denim và kaki cho phong cách năng động.",
    imageUrl: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "vay-dam",
    name: "Váy và chân váy",
    slug: "vay-dam",
    description: "Dáng váy trẻ trung cho nhiều dịp khác nhau.",
    imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80",
  },
];

const products: MockProduct[] = [
  {
    id: "1",
    name: "Áo Thun Basic Oversize Màu Kem",
    price: 250000,
    originalPrice: 350000,
    description: "Áo thun form rộng thoải mái, chất liệu cotton 100% thoáng mát, phù hợp đi học, đi chơi và mặc hàng ngày.",
    imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
    stock: 42,
    isNew: true,
    categoryId: "ao-thun",
    colorOptions: "Kem,Nâu Sẫm,Đất Nung",
    sizeOptions: "S,M,L,XL",
    averageRating: 4.8,
    reviewsCount: 124,
    images: [
      { id: "1-1", imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop", displayOrder: 1 },
      { id: "1-2", imageUrl: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop", displayOrder: 2 },
    ],
  },
  {
    id: "2",
    name: "Quần Jean Ống Rộng Xanh Denim",
    price: 450000,
    originalPrice: 520000,
    description: "Quần jean ống rộng lưng vừa, dễ phối với sneaker và áo thun.",
    imageUrl: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800&auto=format&fit=crop",
    stock: 28,
    isNew: false,
    categoryId: "quan-jean",
    colorOptions: "Denim,Đen,Xám",
    sizeOptions: "S,M,L,XL",
    averageRating: 4.6,
    reviewsCount: 81,
    images: [
      { id: "2-1", imageUrl: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800&auto=format&fit=crop", displayOrder: 1 },
      { id: "2-2", imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800&auto=format&fit=crop", displayOrder: 2 },
    ],
  },
  {
    id: "3",
    name: "Áo Hoodie Trơn Form Rộng",
    price: 350000,
    originalPrice: 430000,
    description: "Hoodie nỉ mềm, form rộng vừa phải, có túi kangaroo tiện dụng.",
    imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop",
    stock: 35,
    isNew: true,
    categoryId: "ao-khoac",
    colorOptions: "Xám,Đen,Kem",
    sizeOptions: "M,L,XL,XXL",
    averageRating: 4.9,
    reviewsCount: 96,
    images: [
      { id: "3-1", imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop", displayOrder: 1 },
      { id: "3-2", imageUrl: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?q=80&w=800&auto=format&fit=crop", displayOrder: 2 },
    ],
  },
  {
    id: "4",
    name: "Áo Sơ Mi Tay Ngắn Trắng",
    price: 280000,
    originalPrice: 320000,
    description: "Áo sơ mi tay ngắn chất vải nhẹ, phù hợp phong cách tối giản.",
    imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
    stock: 31,
    isNew: false,
    categoryId: "ao-thun",
    colorOptions: "Trắng,Kem,Đen",
    sizeOptions: "S,M,L,XL",
    averageRating: 4.5,
    reviewsCount: 43,
    images: [
      { id: "4-1", imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80", displayOrder: 1 },
    ],
  },
  {
    id: "5",
    name: "Chân Váy Xếp Ly Bè",
    price: 220000,
    originalPrice: 280000,
    description: "Chân váy xếp ly gọn dáng, dễ phối cùng áo phông hoặc cardigan.",
    imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80",
    stock: 24,
    isNew: false,
    categoryId: "vay-dam",
    colorOptions: "Kem,Nâu Sẫm,Đen",
    sizeOptions: "S,M,L",
    averageRating: 4.7,
    reviewsCount: 59,
    images: [
      { id: "5-1", imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80", displayOrder: 1 },
    ],
  },
  {
    id: "6",
    name: "Áo Khoác Bomber Đen",
    price: 550000,
    originalPrice: 650000,
    description: "Bomber có khóa kéo, chất liệu đứng form và hợp thời tiết se lạnh.",
    imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
    stock: 18,
    isNew: false,
    categoryId: "ao-khoac",
    colorOptions: "Đen,Xám,Nâu Sẫm",
    sizeOptions: "M,L,XL",
    averageRating: 4.4,
    reviewsCount: 37,
    images: [
      { id: "6-1", imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop", displayOrder: 1 },
    ],
  },
  {
    id: "7",
    name: "Quần Short Kaki Bè",
    price: 190000,
    originalPrice: 240000,
    description: "Quần short kaki lưng thun, gọn nhẹ cho ngày nắng.",
    imageUrl: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=800&auto=format&fit=crop",
    stock: 46,
    isNew: false,
    categoryId: "quan-jean",
    colorOptions: "Kem,Nâu Sẫm,Đen",
    sizeOptions: "S,M,L,XL",
    averageRating: 4.3,
    reviewsCount: 22,
    images: [
      { id: "7-1", imageUrl: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=800&auto=format&fit=crop", displayOrder: 1 },
    ],
  },
  {
    id: "8",
    name: "Áo Polo Thanh Lịch",
    price: 290000,
    originalPrice: 350000,
    description: "Áo polo cổ bẻ, chất vải đứng nhẹ cho outfit gọn gàng.",
    imageUrl: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?q=80&w=800&auto=format&fit=crop",
    stock: 33,
    isNew: true,
    categoryId: "ao-thun",
    colorOptions: "Trắng,Đen,Kem",
    sizeOptions: "S,M,L,XL",
    averageRating: 4.8,
    reviewsCount: 76,
    images: [
      { id: "8-1", imageUrl: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?q=80&w=800&auto=format&fit=crop", displayOrder: 1 },
    ],
  },
  {
    id: "9",
    name: "Đầm Midi Hoa Nhỏ",
    price: 420000,
    originalPrice: 490000,
    description: "Đầm midi hoa nhỏ, dáng xòe nhẹ và thoải mái khi đi chơi cuối tuần.",
    imageUrl: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?q=80&w=800&auto=format&fit=crop",
    stock: 16,
    isNew: true,
    categoryId: "vay-dam",
    colorOptions: "Kem,Trắng,Đất Nung",
    sizeOptions: "S,M,L",
    averageRating: 4.6,
    reviewsCount: 31,
    images: [
      { id: "9-1", imageUrl: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?q=80&w=800&auto=format&fit=crop", displayOrder: 1 },
    ],
  },
  {
    id: "10",
    name: "Áo Cardigan Mỏng Màu Nâu",
    price: 390000,
    originalPrice: 460000,
    description: "Cardigan mỏng có nút, dễ khoác ngoài khi trời mát.",
    imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop",
    stock: 21,
    isNew: false,
    categoryId: "ao-khoac",
    colorOptions: "Nâu Sẫm,Kem,Xám",
    sizeOptions: "S,M,L,XL",
    averageRating: 4.5,
    reviewsCount: 44,
    images: [
      { id: "10-1", imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop", displayOrder: 1 },
    ],
  },
];

const storageKey = "ely_mock_orders";
const usersStorageKey = "ely_mock_users";

const defaultUsers: MockUser[] = [
  {
    id: "admin-1",
    username: "Admin Ely",
    email: "admin@ely.com",
    role: "Admin",
    password: "admin123",
  },
  {
    id: "user-1",
    username: "Ely User",
    email: "user@ely.com",
    role: "User",
    password: "user123",
  },
];

const getStoredOrders = (): MockOrder[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]") as MockOrder[];
  } catch {
    return [];
  }
};

const setStoredOrders = (orders: MockOrder[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(storageKey, JSON.stringify(orders));
  }
};

const getStoredUsers = (): MockUser[] => {
  if (typeof window === "undefined") return defaultUsers;
  try {
    const storedUsers = JSON.parse(localStorage.getItem(usersStorageKey) || "[]") as MockUser[];
    return [...defaultUsers, ...storedUsers.filter((user) => !defaultUsers.some((defaultUser) => defaultUser.email === user.email))];
  } catch {
    return defaultUsers;
  }
};

const setStoredUsers = (users: MockUser[]) => {
  if (typeof window !== "undefined") {
    const customUsers = users.filter((user) => !defaultUsers.some((defaultUser) => defaultUser.email === user.email));
    localStorage.setItem(usersStorageKey, JSON.stringify(customUsers));
  }
};

const sanitizeUser = (user: MockUser) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  role: user.role,
});

const createToken = (user: MockUser) => `mock-token-${user.role.toLowerCase()}-${user.id}`;

const productWithCategory = (product: MockProduct) => ({
  ...product,
  category: categories.find((category) => category.id === product.categoryId),
});

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();

const readBody = <T>(options?: RequestInit): T => {
  if (!options?.body || typeof options.body !== "string") {
    return {} as T;
  }
  return JSON.parse(options.body) as T;
};

const listProducts = (searchParams: URLSearchParams) => {
  const q = normalize(searchParams.get("q") || "");
  const category = searchParams.get("category") || "";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(Number(searchParams.get("page") || 1), 1);
  const limit = Math.max(Number(searchParams.get("limit") || 8), 1);

  let filtered = products.filter((product) => {
    const productCategory = categories.find((category) => category.id === product.categoryId);
    const searchableText = `${product.name} ${productCategory?.name || ""}`;
    const matchesSearch = !q || normalize(searchableText).includes(q);
    const matchesCategory = !category || category === "all" || product.categoryId === category;
    const matchesMin = !minPrice || product.price >= minPrice;
    const matchesMax = !maxPrice || product.price <= maxPrice;
    return matchesSearch && matchesCategory && matchesMin && matchesMax;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    return Number(b.isNew) - Number(a.isNew) || Number(b.id) - Number(a.id);
  });

  const total = filtered.length;
  const pages = Math.max(Math.ceil(total / limit), 1);
  const safePage = Math.min(page, pages);
  const start = (safePage - 1) * limit;

  return {
    products: filtered.slice(start, start + limit).map(productWithCategory),
    total,
    page: safePage,
    pages,
  };
};

const createOrder = (options?: RequestInit) => {
  const body = readBody<{
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod?: string;
    items: MockOrderItemInput[];
  }>(options);

  const orderItems = body.items.map((item, index) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return {
      id: `item-${Date.now()}-${index}`,
      productId: item.productId,
      quantity: item.quantity,
      price: product?.price || 0,
      color: item.color,
      size: item.size,
      product: product ? { name: product.name, imageUrl: product.imageUrl } : undefined,
    };
  });

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = subtotal >= 500000 ? 0 : 30000;
  const order: MockOrder = {
    id: `ELY-${Date.now().toString().slice(-8)}`,
    customerName: body.customerName,
    customerPhone: body.customerPhone,
    shippingAddress: body.shippingAddress,
    totalAmount: subtotal + shippingCost,
    orderDate: new Date().toISOString(),
    status: "Pending",
    paymentMethod: body.paymentMethod || "COD",
    orderItems,
  };

  setStoredOrders([order, ...getStoredOrders()]);

  return {
    message: "Order created with mock checkout",
    orderId: order.id,
    totalAmount: order.totalAmount,
  };
};

const login = (options?: RequestInit) => {
  const body = readBody<{ email: string; password: string }>(options);
  const email = normalize(body.email || "");
  const password = body.password || "";
  const user = getStoredUsers().find((candidate) => normalize(candidate.email) === email);

  if (!user) {
    throw new Error("Email hoặc mật khẩu không đúng");
  }

  const isAdminShortcut = user.email === "admin@ely.com" && password === "password";
  if (user.password !== password && !isAdminShortcut) {
    throw new Error("Email hoặc mật khẩu không đúng");
  }

  return {
    token: createToken(user),
    user: sanitizeUser(user),
  };
};

const register = (options?: RequestInit) => {
  const body = readBody<{ username: string; email: string; password: string }>(options);
  const users = getStoredUsers();
  const email = normalize(body.email || "");

  if (!body.username || !body.email || !body.password) {
    throw new Error("Vui lòng nhập đầy đủ thông tin đăng ký");
  }

  if (users.some((user) => normalize(user.email) === email)) {
    throw new Error("Email đã được sử dụng");
  }

  const user: MockUser = {
    id: `user-${Date.now()}`,
    username: body.username,
    email: body.email,
    role: "User",
    password: body.password,
  };

  setStoredUsers([...users, user]);

  return {
    token: createToken(user),
    user: sanitizeUser(user),
  };
};

const getAnalytics = (kind: string) => {
  const orders = getStoredOrders();
  const revenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  if (kind === "overview") {
    return {
      totalRevenue: revenue,
      totalOrders: orders.length,
      averageOrderValue: orders.length ? Math.round(revenue / orders.length) : 0,
      totalProducts: products.length,
      totalCustomers: Math.max(orders.length, 1),
    };
  }

  if (kind === "top-products") {
    return products.slice(0, 5).map((product) => ({
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      quantitySold: orders.reduce((sum, order) => {
        const item = order.orderItems.find((orderItem) => orderItem.productId === product.id);
        return sum + (item?.quantity || 0);
      }, 0),
      revenue: orders.reduce((sum, order) => {
        const item = order.orderItems.find((orderItem) => orderItem.productId === product.id);
        return sum + (item ? item.quantity * item.price : 0);
      }, 0),
    }));
  }

  if (kind === "revenue-chart") {
    return Array.from({ length: 7 }, (_, index) => ({
      date: new Date(Date.now() - (6 - index) * 86400000).toISOString(),
      revenue: index === 6 ? revenue : 0,
      ordersCount: index === 6 ? orders.length : 0,
    }));
  }

  if (kind === "order-status") {
    return [{ status: "Pending", count: orders.length, percentage: orders.length ? 100 : 0 }];
  }

  return null;
};

export async function mockApiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const method = (options?.method || "GET").toUpperCase();
  const url = new URL(endpoint, "http://mock.local");
  const pathname = url.pathname;

  if (method === "GET" && pathname === "/categories") {
    return categories as T;
  }

  if (method === "POST" && pathname === "/auth/login") {
    return login(options) as T;
  }

  if (method === "POST" && pathname === "/auth/register") {
    return register(options) as T;
  }

  if (method === "GET" && pathname === "/products") {
    return listProducts(url.searchParams) as T;
  }

  if (method === "GET" && pathname.startsWith("/products/")) {
    const id = pathname.split("/").pop() || "";
    const product = products.find((candidate) => candidate.id === id);
    if (!product) throw new Error("Không tìm thấy sản phẩm");
    return productWithCategory(product) as T;
  }

  if (method === "POST" && pathname === "/orders") {
    return createOrder(options) as T;
  }

  if (method === "GET" && (pathname === "/orders" || pathname === "/orders/my-orders")) {
    return getStoredOrders() as T;
  }

  if (method === "GET" && pathname.startsWith("/reviews/product/")) {
    return { reviews: [], averageRating: 0, reviewsCount: 0, canReview: false } as T;
  }

  if (method === "POST" && pathname === "/reviews") {
    return { message: "Review saved in mock mode" } as T;
  }

  if (method === "GET" && pathname.startsWith("/analytics/")) {
    const kind = pathname.replace("/analytics/", "");
    return getAnalytics(kind) as T;
  }

  throw new Error(`Mock API does not support ${method} ${pathname}`);
}
