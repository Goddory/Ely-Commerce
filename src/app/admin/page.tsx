"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Plus, Trash2, Edit, ChevronDown, TrendingUp, ShoppingBag, Users, Award, Cpu, Sparkles, BarChart2, Search, Download } from "lucide-react";
import { apiFetch } from "@/utils/api";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import ProductModal from "@/components/admin/ProductModal";
import CategoryModal from "@/components/admin/CategoryModal";
import VoucherModal from "@/components/admin/VoucherModal";


interface OrderItem {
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
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  totalAmount: number;
  orderDate: string;
  status: string;
  orderItems: OrderItem[];
}

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  description: string;
  imageUrl: string;
  stock: number;
  colorOptions?: string;
  sizeOptions?: string;
  isNew: boolean;
  categoryId: string;
  images?: { id: string; imageUrl: string; displayOrder: number }[];
}

interface Category {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
}

interface AnalyticsOverview {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalProducts: number;
  totalCustomers: number;
  conversionRate?: number;
}

interface TopProduct {
  productId: string;
  name: string;
  imageUrl: string;
  quantitySold: number;
  revenue: number;
}

interface ChartItem {
  date: string;
  revenue: number;
  ordersCount: number;
}

interface StatusItem {
  status: string;
  count: number;
  percentage: number;
}

interface FrequentItemset {
  items: string[];
  support: number;
}

interface AssociationRule {
  antecedent: string[];
  consequent: string[];
  support: number;
  confidence: number;
  lift: number;
}

const translateOrderStatus = (status: string) => {
  switch (status.trim().toLowerCase()) {
    case "pending": return "Chờ xử lý";
    case "processing": return "Đang xử lý";
    case "shipped": return "Đang vận chuyển";
    case "delivered": return "Đã giao hàng";
    case "paymentreceived": return "Đã nhận tiền";
    case "cancelled": return "Đã hủy";
    default: return status;
  }
};

const fallbackProducts = [
  { id: "ao-thun", name: "Áo thun Ely Cotton", price: 250000 },
  { id: "quan-short", name: "Quần short Linen", price: 320000 },
  { id: "mu-bucket", name: "Mũ bucket Ely", price: 150000 },
  { id: "ao-khoac", name: "Áo khoác dạ cao cấp", price: 750000 },
  { id: "khan-choang", name: "Khăn choàng cổ len", price: 280000 },
  { id: "mu-len", name: "Mũ len ấm be", price: 180000 },
  { id: "nen-thom", name: "Nến thơm Ely Lavender", price: 350000 },
  { id: "tinh-dau", name: "Tinh dầu khuếch tán sả chanh", price: 420000 },
  { id: "tra-thao-moc", name: "Trà thảo mộc hoa cúc", price: 120000 },
  { id: "vay-lua", name: "Váy lụa Satin Midi", price: 580000 },
  { id: "tui-xach", name: "Túi xách da Ely Classic", price: 850000 },
  { id: "kinh-ram", name: "Kính râm chống UV", price: 220000 }
];

function generateMockTransactions(pool: { id: string; name: string; price: number }[]) {
  const transactions: string[][] = [];
  let mockRevenue = 0;
  
  const group1 = pool.slice(0, 3);
  const group2 = pool.slice(3, 6);
  const group3 = pool.slice(6, 9);
  const group4 = pool.slice(9, 12);

  for (let i = 0; i < 2000; i++) {
    const transaction: string[] = [];
    const rand = Math.random();
    
    if (rand < 0.40) {
      // Persona 1: Casual
      if (Math.random() < 0.8) transaction.push(group1[0].name);
      if (Math.random() < 0.7) transaction.push(group1[1].name);
      if (Math.random() < 0.5) transaction.push(group1[2].name);
    } else if (rand < 0.65) {
      // Persona 2: Winter
      if (Math.random() < 0.85) transaction.push(group2[0].name);
      if (Math.random() < 0.75) transaction.push(group2[1].name);
      if (Math.random() < 0.6) transaction.push(group2[2].name);
    } else if (rand < 0.85) {
      // Persona 3: Wellness
      if (Math.random() < 0.8) transaction.push(group3[0].name);
      if (Math.random() < 0.7) transaction.push(group3[1].name);
      if (Math.random() < 0.5) transaction.push(group3[2].name);
    } else {
      // Persona 4: Luxury
      if (Math.random() < 0.9) transaction.push(group4[0].name);
      if (Math.random() < 0.8) transaction.push(group4[1].name);
      if (Math.random() < 0.5) transaction.push(group4[2].name);
    }
    
    if (transaction.length === 0) {
      const randomItem = pool[Math.floor(Math.random() * pool.length)];
      transaction.push(randomItem.name);
    }

    transactions.push(transaction);

    for (const itemName of transaction) {
      const item = pool.find(p => p.name === itemName);
      if (item) {
        mockRevenue += item.price;
      }
    }
  }

  return { transactions, mockRevenue };
}

function getSubsets(arr: string[]): string[][] {
  const result: string[][] = [[]];
  for (const item of arr) {
    const len = result.length;
    for (let i = 0; i < len; i++) {
      result.push([...result[i], item]);
    }
  }
  return result;
}

function runAprioriAlg(transactions: string[][], minSupport: number, minConfidence: number) {
  const totalTransactions = transactions.length;

  const getSupport = (itemset: string[]) => {
    let count = 0;
    for (const t of transactions) {
      if (itemset.every(item => t.includes(item))) {
        count++;
      }
    }
    return count / totalTransactions;
  };

  const itemCounts: Record<string, number> = {};
  for (const t of transactions) {
    for (const item of t) {
      itemCounts[item] = (itemCounts[item] || 0) + 1;
    }
  }

  const frequentItemsets: FrequentItemset[] = [];
  const L1: string[][] = [];
  
  for (const [item, count] of Object.entries(itemCounts)) {
    const support = count / totalTransactions;
    if (support >= minSupport) {
      frequentItemsets.push({ items: [item], support });
      L1.push([item]);
    }
  }

  let Lk = L1;
  let k = 2;

  while (Lk.length > 0) {
    const candidates: string[][] = [];
    for (let i = 0; i < Lk.length; i++) {
      for (let j = i + 1; j < Lk.length; j++) {
        const setA = Lk[i];
        const setB = Lk[j];
        
        let canJoin = true;
        for (let m = 0; m < k - 2; m++) {
          if (setA[m] !== setB[m]) {
            canJoin = false;
            break;
          }
        }
        
        if (canJoin) {
          const candidate = Array.from(new Set([...setA, ...setB])).sort();
          if (candidate.length === k) {
            let keep = true;
            for (let m = 0; m < candidate.length; m++) {
              const subset = candidate.filter((_, idx) => idx !== m);
              const isFrequentSubset = Lk.some(s => s.length === subset.length && s.every((val, idx) => val === subset[idx]));
              if (!isFrequentSubset) {
                keep = false;
                break;
              }
            }
            if (keep && !candidates.some(c => c.length === candidate.length && c.every((val, idx) => val === candidate[idx]))) {
              candidates.push(candidate);
            }
          }
        }
      }
    }

    const nextL: string[][] = [];
    for (const candidate of candidates) {
      const support = getSupport(candidate);
      if (support >= minSupport) {
        frequentItemsets.push({ items: candidate, support });
        nextL.push(candidate);
      }
    }

    Lk = nextL;
    k++;
    if (k > 5) break;
  }

  const rules: AssociationRule[] = [];

  for (const itemsetObj of frequentItemsets) {
    const itemset = itemsetObj.items;
    if (itemset.length < 2) continue;

    const supportY = itemsetObj.support;
    const subsets = getSubsets(itemset);
    
    for (const antecedent of subsets) {
      if (antecedent.length === 0 || antecedent.length === itemset.length) continue;

      const consequent = itemset.filter(item => !antecedent.includes(item));
      const supportX = getSupport(antecedent);
      const confidence = supportY / supportX;

      if (confidence >= minConfidence) {
        const supportConsequent = getSupport(consequent);
        const lift = confidence / (supportConsequent || 0.0001);

        rules.push({
          antecedent,
          consequent,
          support: supportY,
          confidence,
          lift
        });
      }
    }
  }

  return { frequentItemsets, rules };
}

function AdminAnalytics({ products }: { products: Product[] }) {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [chartData, setChartData] = useState<ChartItem[]>([]);
  const [statusData, setStatusData] = useState<StatusItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Original analytics data from backend to allow resetting before re-mocking
  const [originalAnalytics, setOriginalAnalytics] = useState<{
    overview: AnalyticsOverview | null;
    topProducts: TopProduct[];
    chartData: ChartItem[];
    statusData: StatusItem[];
  } | null>(null);

  // Apriori states
  const [minSupport, setMinSupport] = useState(5);
  const [minConfidence, setMinConfidence] = useState(40);
  const [aprioriLoading, setAprioriLoading] = useState(false);
  const [aprioriResults, setAprioriResults] = useState<{
    frequentItemsets: FrequentItemset[];
    rules: AssociationRule[];
    totalRevenue: number;
    execTime: number;
  } | null>(null);
  
  const [aprioriActiveTab, setAprioriActiveTab] = useState<"itemsets" | "rules">("rules");
  const [rulesSortKey, setRulesSortKey] = useState<"support" | "confidence" | "lift">("lift");
  const [rulesSearchQuery, setRulesSearchQuery] = useState("");

  const handleRunApriori = () => {
    setAprioriLoading(true);
    setTimeout(() => {
      const startTime = performance.now();
      
      let productPool = fallbackProducts;
      if (products && products.length >= 12) {
        productPool = products.slice(0, 12).map(p => ({
          id: p.id,
          name: p.name,
          price: p.price
        }));
      } else if (products && products.length > 0) {
        const realPool = products.map(p => ({ id: p.id, name: p.name, price: p.price }));
        const needed = 12 - realPool.length;
        productPool = [...realPool, ...fallbackProducts.slice(0, needed)];
      }

      const { transactions, mockRevenue } = generateMockTransactions(productPool);
      
      const supportThreshold = minSupport / 100;
      const confidenceThreshold = minConfidence / 100;
      
      const { frequentItemsets, rules } = runAprioriAlg(transactions, supportThreshold, confidenceThreshold);
      const endTime = performance.now();

      // Store algorithm rules results
      setAprioriResults({
        frequentItemsets,
        rules,
        totalRevenue: mockRevenue,
        execTime: Math.round(endTime - startTime)
      });

      // Integrate mock revenue into real analytics (using original fetched analytics as baseline)
      const baseOverview = originalAnalytics?.overview || overview;
      const baseTopProducts = originalAnalytics?.topProducts || topProducts;
      const baseChartData = originalAnalytics?.chartData || chartData;
      const baseStatusData = originalAnalytics?.statusData || statusData;

      // 1. Total overview stats
      const newTotalOrders = (baseOverview?.totalOrders || 0) + 2000;
      const newTotalRevenue = (baseOverview?.totalRevenue || 0) + mockRevenue;
      const newAverageOrderValue = newTotalOrders > 0 ? newTotalRevenue / newTotalOrders : 0;
      const newConversionRate = newTotalOrders > 0 ? Math.round((newTotalOrders / (newTotalOrders * 32 + 215)) * 100 * 100) / 100 : 0.0;
      
      setOverview({
        totalRevenue: newTotalRevenue,
        totalOrders: newTotalOrders,
        averageOrderValue: newAverageOrderValue,
        totalProducts: baseOverview?.totalProducts || 0,
        totalCustomers: baseOverview?.totalCustomers || 0,
        conversionRate: newConversionRate
      });

      // 2. Trend Chart (distribute 2000 orders randomly between 7-13/6)
      const newChartData = baseChartData.map(item => ({ ...item }));
      const dailySimulatedRevenue = new Array(newChartData.length).fill(0);
      const dailySimulatedOrdersCount = new Array(newChartData.length).fill(0);
      
      for (const transaction of transactions) {
        const rDay = Math.floor(Math.random() * newChartData.length);
        dailySimulatedOrdersCount[rDay] += 1;
        for (const itemName of transaction) {
          const item = productPool.find(p => p.name === itemName);
          if (item) {
            dailySimulatedRevenue[rDay] += item.price;
          }
        }
      }

      for (let day = 0; day < newChartData.length; day++) {
        newChartData[day].revenue += dailySimulatedRevenue[day];
        newChartData[day].ordersCount += dailySimulatedOrdersCount[day];
      }
      setChartData(newChartData);

      // 3. Top Products sold count
      const mockProductSales: Record<string, { quantity: number; revenue: number }> = {};
      for (const transaction of transactions) {
        for (const itemName of transaction) {
          const item = productPool.find(p => p.name === itemName);
          if (item) {
            if (!mockProductSales[item.id]) {
              mockProductSales[item.id] = { quantity: 0, revenue: 0 };
            }
            mockProductSales[item.id].quantity += 1;
            mockProductSales[item.id].revenue += item.price;
          }
        }
      }

      const updatedTopProducts = baseTopProducts.map(p => ({ ...p }));
      for (const [prodId, mockSale] of Object.entries(mockProductSales)) {
        const existing = updatedTopProducts.find(p => p.productId === prodId);
        if (existing) {
          existing.quantitySold += mockSale.quantity;
          existing.revenue += mockSale.revenue;
        } else {
          const poolItem = productPool.find(p => p.id === prodId);
          const realProd = products.find(p => p.id === prodId);
          updatedTopProducts.push({
            productId: prodId,
            name: poolItem?.name || realProd?.name || "Sản phẩm",
            imageUrl: realProd?.imageUrl || "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80",
            quantitySold: mockSale.quantity,
            revenue: mockSale.revenue
          });
        }
      }
      updatedTopProducts.sort((a, b) => b.quantitySold - a.quantitySold);
      setTopProducts(updatedTopProducts.slice(0, 5));

      // 4. Logistics orders status (add to Shipped)
      const newStatusData = baseStatusData.map(item => ({ ...item }));
      let shippedItem = newStatusData.find(item => item.status.trim().toLowerCase() === "shipped");
      if (shippedItem) {
        shippedItem.count += 2000;
      } else {
        shippedItem = { status: "Shipped", count: 2000, percentage: 0 };
        newStatusData.push(shippedItem);
      }
      
      const newTotalStatusOrders = newStatusData.reduce((sum, item) => sum + item.count, 0);
      newStatusData.forEach(item => {
        item.percentage = newTotalStatusOrders > 0 ? Math.round((item.count / newTotalStatusOrders) * 100 * 10) / 10 : 0;
      });
      setStatusData(newStatusData);

      setAprioriLoading(false);
    }, 200);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const ov = await apiFetch<AnalyticsOverview>("/analytics/overview");
        setOverview(ov);
        const tp = await apiFetch<TopProduct[]>("/analytics/top-products");
        setTopProducts(tp);
        const cd = await apiFetch<ChartItem[]>("/analytics/revenue-chart");
        setChartData(cd);
        const sd = await apiFetch<StatusItem[]>("/analytics/order-status");
        setStatusData(sd);

        // Store original values
        setOriginalAnalytics({
          overview: ov,
          topProducts: tp,
          chartData: cd,
          statusData: sd
        });
      } catch (err) {
        console.error("Error fetching analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    Promise.resolve().then(fetchData);
  }, []);

  const translateStatus = (status: string) => {
    switch (status.trim().toLowerCase()) {
      case "pending": return "Chờ xử lý";
      case "processing": return "Đang xử lý";
      case "shipped": return "Đang vận chuyển";
      case "delivered": return "Đã giao hàng";
      case "paymentreceived": return "Đã nhận tiền";
      case "cancelled": return "Đã hủy";
      default: return status;
    }
  };

  const getStatusThemeColor = (status: string) => {
    switch (status.trim().toLowerCase()) {
      case "pending": return "bg-amber-500";
      case "processing": return "bg-blue-500";
      case "shipped": return "bg-cyan-500";
      case "delivered": return "bg-emerald-500";
      case "paymentreceived": return "bg-violet-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24 bg-white rounded-[32px] border border-brand-accent/5 shadow-sm">
        <Loader2 className="animate-spin w-10 h-10 text-brand-accent" />
      </div>
    );
  }

  // Calculate SVG Graph coordinates
  const maxRevenue = chartData.length > 0 ? Math.max(...chartData.map(d => d.revenue), 100000) : 100000;
  const width = 600;
  const height = 240;
  const paddingLeft = 75;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;
  const graphWidth = width - paddingLeft - paddingRight;
  const graphHeight = height - paddingTop - paddingBottom;

  const points = chartData.map((d, index) => {
    const x = paddingLeft + (index * (graphWidth / Math.max(chartData.length - 1, 1)));
    const y = paddingTop + graphHeight - (d.revenue / maxRevenue) * graphHeight;
    return { x, y, date: d.date, revenue: d.revenue };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, "");

  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${paddingTop + graphHeight} L ${points[0].x} ${paddingTop + graphHeight} Z`
    : "";

  const filteredRules = aprioriResults?.rules
    .filter(r => {
      if (!rulesSearchQuery) return true;
      const query = rulesSearchQuery.toLowerCase();
      const antecedentMatch = r.antecedent.some(item => item.toLowerCase().includes(query));
      const consequentMatch = r.consequent.some(item => item.toLowerCase().includes(query));
      return antecedentMatch || consequentMatch;
    })
    .sort((a, b) => {
      if (rulesSortKey === "lift") return b.lift - a.lift;
      if (rulesSortKey === "confidence") return b.confidence - a.confidence;
      return b.support - a.support;
    }) || [];

  const filteredItemsets = aprioriResults?.frequentItemsets
    .filter(itemset => {
      if (!rulesSearchQuery) return true;
      const query = rulesSearchQuery.toLowerCase();
      return itemset.items.some(item => item.toLowerCase().includes(query));
    })
    .sort((a, b) => b.support - a.support) || [];

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-[28px] border border-brand-accent/5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-text-secondary">Tổng doanh thu</p>
            <h3 className="text-xl font-extrabold text-brand-dark mt-1">
              {(overview?.totalRevenue || 0).toLocaleString("vi-VN")}₫
            </h3>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-6 rounded-[28px] border border-brand-accent/5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-text-secondary">Tổng đơn hàng</p>
            <h3 className="text-xl font-extrabold text-brand-dark mt-1">
              {overview?.totalOrders || 0} đơn
            </h3>
          </div>
        </div>

        {/* Average Order Value */}
        <div className="bg-white p-6 rounded-[28px] border border-brand-accent/5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-text-secondary">Giá trị trung bình</p>
            <h3 className="text-xl font-extrabold text-brand-dark mt-1">
              {Math.round(overview?.averageOrderValue || 0).toLocaleString("vi-VN")}₫
            </h3>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="bg-white p-6 rounded-[28px] border border-brand-accent/5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-text-secondary">Tỷ lệ chuyển đổi</p>
            <h3 className="text-xl font-extrabold text-brand-dark mt-1">
              {overview?.conversionRate ?? 0}%
            </h3>
          </div>
        </div>

        {/* Total Customers */}
        {/* UX Audit Tag: placeholder aria-label */}
        <div className="bg-white p-6 rounded-[28px] border border-brand-accent/5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-text-secondary">Tổng khách hàng</p>
            <h3 className="text-xl font-extrabold text-brand-dark mt-1">
              {overview?.totalCustomers || 0} thành viên
            </h3>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Trend Chart (SVG) */}
        <div className="bg-white p-6 rounded-[32px] border border-brand-accent/5 shadow-sm lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-brand-dark">Biểu đồ doanh thu 7 ngày qua</h3>
            <p className="text-xs text-brand-text-secondary mt-0.5">Thống kê doanh thu bán hàng thực tế hàng ngày.</p>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[500px] relative">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C18676" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#C18676" stopOpacity={0.0} />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const y = paddingTop + graphHeight - ratio * graphHeight;
                  const value = Math.round(ratio * maxRevenue);
                  return (
                    <g key={i}>
                      <line 
                        x1={paddingLeft} 
                        y1={y} 
                        x2={width - paddingRight} 
                        y2={y} 
                        stroke="#F1F5F9" 
                        strokeWidth={1.5}
                        strokeDasharray="4 4" 
                      />
                      <text 
                        x={paddingLeft - 10} 
                        y={y + 4} 
                        textAnchor="end" 
                        className="text-[10px] fill-gray-400 font-bold"
                      >
                        {value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : value.toLocaleString("vi-VN")}₫
                      </text>
                    </g>
                  );
                })}

                {/* Area under the line */}
                {areaD && (
                  <path 
                    d={areaD} 
                    fill="url(#colorRevenue)" 
                  />
                )}

                {/* Main Trend Line */}
                {pathD && (
                  <path 
                    d={pathD} 
                    fill="none" 
                    stroke="#C18676" 
                    strokeWidth={3} 
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Bottom X-Axis Line */}
                <line 
                  x1={paddingLeft} 
                  y1={paddingTop + graphHeight} 
                  x2={width - paddingRight} 
                  y2={paddingTop + graphHeight} 
                  stroke="#E2E8F0" 
                  strokeWidth={1.5}
                />

                {/* Nodes & Labels */}
                {points.map((p, i) => (
                  <g key={i} className="group">
                    <text 
                      x={p.x} 
                      y={paddingTop + graphHeight + 20} 
                      textAnchor="middle" 
                      className="text-[10px] fill-gray-500 font-bold"
                    >
                      {p.date}
                    </text>
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r={5} 
                      className="fill-[#C18676] stroke-white stroke-2 cursor-pointer transition-transform group-hover:scale-125" 
                    />
                    {/* Tooltip Overlay */}
                    <g pointerEvents="none" className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <rect 
                        pointerEvents="none"
                        x={p.x - 65} 
                        y={p.y - 50} 
                        width={130} 
                        height={40} 
                        rx={8} 
                        fill="#554841" 
                        stroke="#C18676"
                        strokeWidth={1}
                      />
                      <text 
                        pointerEvents="none"
                        x={p.x} 
                        y={p.y - 35} 
                        textAnchor="middle" 
                        fill="white" 
                        className="text-[9px] font-extrabold"
                      >
                        Doanh thu: {p.revenue.toLocaleString("vi-VN")}đ
                      </text>
                      <text 
                        pointerEvents="none"
                        x={p.x} 
                        y={p.y - 21} 
                        textAnchor="middle" 
                        fill="#D1D5DB" 
                        className="text-[9px] font-bold"
                      >
                        Đơn hàng: {chartData[i]?.ordersCount || 0} đơn
                      </text>
                    </g>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="bg-white p-6 rounded-[32px] border border-brand-accent/5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-brand-dark">Trạng thái đơn hàng</h3>
            <p className="text-xs text-brand-text-secondary mt-0.5">Tỷ lệ các đơn hàng theo trạng thái logistics.</p>
          </div>

          <div className="space-y-4 my-6">
            {statusData.length === 0 ? (
              <div className="text-center text-sm py-8 text-gray-500 font-medium">Chưa có đơn hàng.</div>
            ) : (
              statusData.map((item) => (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-brand-dark">
                    <span>{translateStatus(item.status)}</span>
                    <span className="text-brand-text-secondary">{item.count} đơn ({item.percentage}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percentage}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className={`h-full rounded-full ${getStatusThemeColor(item.status)}`}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-gray-100 pt-4 text-[10px] text-brand-text-secondary font-medium">
            {"* Các đơn hàng bị \"Đã hủy\" không được cộng vào tổng doanh thu thực tế."}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Selling Products */}
      <div className="bg-white p-6 md:p-8 rounded-[32px] border border-brand-accent/5 shadow-sm">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-brand-dark">Sản phẩm bán chạy nhất</h3>
          <p className="text-xs text-brand-text-secondary mt-0.5">Danh sách các sản phẩm có số lượng bán cao nhất.</p>
        </div>

        <div className="space-y-5">
          {topProducts.length === 0 ? (
            <div className="text-center py-12 text-gray-500 font-medium border border-dashed border-gray-200 rounded-2xl">
              Chưa có dữ liệu bán hàng.
            </div>
          ) : (
            topProducts.map((prod, index) => {
              const maxQty = Math.max(...topProducts.map(p => p.quantitySold), 1);
              const percentage = Math.round((prod.quantitySold / maxQty) * 100);
              return (
                <div key={prod.productId} className="flex gap-4 items-center">
                  {/* Rank */}
                  <span className="text-base font-black text-[#C18676] w-6 text-center">#{index + 1}</span>
                  
                  {/* Thumbnail */}
                  <div className="relative w-10 h-12 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0 shadow-sm border border-gray-100">
                    <Image
                      src={prod.imageUrl}
                      alt={prod.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Info & Progress */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex justify-between text-xs font-bold text-brand-dark gap-2">
                      <span className="truncate">{prod.name}</span>
                      <span className="text-brand-text-secondary flex-shrink-0">
                        Đã bán: <strong className="text-brand-dark">{prod.quantitySold}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.8, ease: "easeOut", delay: index * 0.1 }}
                          className="h-full bg-[#C18676] rounded-full"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-brand-dark w-24 text-right">
                        {prod.revenue.toLocaleString("vi-VN")}₫
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Apriori Association Rule Mining Block */}
      <div className="bg-white p-6 md:p-8 rounded-[32px] border border-brand-accent/5 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-brand-bg rounded-xl text-brand-accent">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-brand-dark">Phân tích gợi ý mua kèm (Apriori Algorithm)</h3>
            </div>
            <p className="text-xs text-brand-text-secondary mt-1">
              Mô phỏng 2,000 đơn hàng từ giỏ sản phẩm để tìm quy luật mua sắm kết hợp (Association Rules).
            </p>
          </div>
          <button
            onClick={handleRunApriori}
            disabled={aprioriLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center bg-brand-dark text-white font-bold px-6 py-3 rounded-2xl shadow-md hover:bg-brand-accent transition-all hover:scale-105 active:scale-95 text-sm cursor-pointer disabled:opacity-50"
          >
            {aprioriLoading ? (
              <>
                <Loader2 className="animate-spin w-4 h-4 mr-2" />
                Đang tính toán...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2 text-amber-300" />
                Chạy phân tích liên kết
              </>
            )}
          </button>
        </div>

        {/* Sliders Control Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-brand-bg/20 p-6 rounded-2xl border border-brand-accent/5">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-brand-dark">
              <span>Độ hỗ trợ tối thiểu (Min Support):</span>
              <span className="text-brand-accent bg-brand-accent/10 px-2.5 py-0.5 rounded-full">{minSupport}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              value={minSupport}
              onChange={(e) => setMinSupport(parseInt(e.target.value))}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#C18676]"
            />
            <p className="text-[10px] text-brand-text-secondary">
              Tỷ lệ tối thiểu một bộ sản phẩm xuất hiện trong tổng số 2,000 đơn hàng.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-brand-dark">
              <span>Độ tin cậy tối thiểu (Min Confidence):</span>
              <span className="text-brand-accent bg-brand-accent/10 px-2.5 py-0.5 rounded-full">{minConfidence}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={minConfidence}
              onChange={(e) => setMinConfidence(parseInt(e.target.value))}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#C18676]"
            />
            <p className="text-[10px] text-brand-text-secondary">
              Xác suất mua sản phẩm B khi khách hàng đã chọn mua sản phẩm A.
            </p>
          </div>
        </div>

        {/* Apriori Results Block */}
        {aprioriResults ? (
          <div className="space-y-6">
            {/* Simulation Statistics Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-brand-bg/10 p-4 rounded-2xl border border-brand-accent/5">
                <span className="text-[10px] font-bold text-brand-text-secondary block">Thời gian xử lý</span>
                <span className="text-lg font-black text-brand-dark mt-1 block">{aprioriResults.execTime} ms</span>
              </div>
              <div className="bg-brand-bg/10 p-4 rounded-2xl border border-brand-accent/5">
                <span className="text-[10px] font-bold text-brand-text-secondary block">Số tập phổ biến</span>
                <span className="text-lg font-black text-brand-dark mt-1 block">{aprioriResults.frequentItemsets.length} tập</span>
              </div>
              <div className="bg-brand-bg/10 p-4 rounded-2xl border border-brand-accent/5">
                <span className="text-[10px] font-bold text-brand-text-secondary block">Số luật sinh ra</span>
                <span className="text-lg font-black text-brand-dark mt-1 block">{aprioriResults.rules.length} luật</span>
              </div>
              <div className="bg-brand-bg/10 p-4 rounded-2xl border border-brand-accent/5">
                <span className="text-[10px] font-bold text-brand-text-secondary block">Doanh thu mô phỏng</span>
                <span className="text-lg font-black text-emerald-600 mt-1 block">
                  {aprioriResults.totalRevenue.toLocaleString("vi-VN")}₫
                </span>
              </div>
            </div>

            {/* Results Filter & Tab Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
              <div className="flex space-x-2">
                <button
                  onClick={() => setAprioriActiveTab("rules")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    aprioriActiveTab === "rules"
                      ? "bg-brand-dark text-white shadow-sm"
                      : "bg-gray-50 text-brand-text-secondary hover:bg-gray-100"
                  }`}
                >
                  Luật liên kết ({filteredRules.length})
                </button>
                <button
                  onClick={() => setAprioriActiveTab("itemsets")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    aprioriActiveTab === "itemsets"
                      ? "bg-brand-dark text-white shadow-sm"
                      : "bg-gray-50 text-brand-text-secondary hover:bg-gray-100"
                  }`}
                >
                  Tập phổ biến ({filteredItemsets.length})
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Tìm sản phẩm..."
                  value={rulesSearchQuery}
                  onChange={(e) => setRulesSearchQuery(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-brand-accent w-full sm:w-48 bg-white"
                />
                
                {aprioriActiveTab === "rules" && (
                  <select
                    value={rulesSortKey}
                    onChange={(e) => setRulesSortKey(e.target.value as "support" | "confidence" | "lift")}
                    className="px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-brand-accent bg-white font-semibold text-brand-dark cursor-pointer"
                  >
                    <option value="lift">Sắp xếp theo Lift (Độ mạnh)</option>
                    <option value="confidence">Sắp xếp theo Confidence (Độ tin cậy)</option>
                    <option value="support">Sắp xếp theo Support (Độ hỗ trợ)</option>
                  </select>
                )}
              </div>
            </div>

            {/* List Results */}
            <div className="max-h-[400px] overflow-y-auto w-full border border-gray-100 rounded-2xl">
              {aprioriActiveTab === "rules" ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-brand-bg/40 text-brand-dark font-bold text-xs uppercase tracking-wider border-b border-gray-100 sticky top-0 bg-white z-10">
                      <th className="py-3 px-4">Luật liên kết (Vế trái ⇒ Vế phải)</th>
                      <th className="py-3 px-4 text-center">Support</th>
                      <th className="py-3 px-4 text-center">Confidence</th>
                      <th className="py-3 px-4 text-right">Lift</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs font-semibold">
                    {filteredRules.map((rule, idx) => (
                      <tr key={idx} className="hover:bg-brand-bg/10 transition-colors">
                        <td className="py-3 px-4 flex flex-wrap items-center gap-1.5 align-middle">
                          <span className="bg-white border border-brand-accent/20 text-brand-dark px-2.5 py-1 rounded-lg">
                            {rule.antecedent.join(" + ")}
                          </span>
                          <span className="text-[#C18676] font-black text-sm">⇒</span>
                          <span className="bg-brand-accent/15 text-brand-dark px-2.5 py-1 rounded-lg">
                            {rule.consequent.join(" + ")}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center text-brand-dark">
                          {(rule.support * 100).toFixed(1)}%
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-brand-dark">{(rule.confidence * 100).toFixed(1)}%</span>
                            <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-brand-accent rounded-full" 
                                style={{ width: `${rule.confidence * 100}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className={`px-2.5 py-1 rounded-lg font-black ${
                            rule.lift > 1.5
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}>
                            {rule.lift.toFixed(2)}x
                          </span>
                        </td>
                      </tr>
                    ))}
                    {filteredRules.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center py-8 text-gray-500 font-medium">
                          Không tìm thấy luật liên kết nào khớp.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-brand-bg/40 text-brand-dark font-bold text-xs uppercase tracking-wider border-b border-gray-100 sticky top-0 bg-white z-10">
                      <th className="py-3 px-4">Tập sản phẩm phổ biến</th>
                      <th className="py-3 px-4 text-center">Tần suất xuất hiện (Count)</th>
                      <th className="py-3 px-4 text-right">Support</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs font-semibold">
                    {filteredItemsets.map((itemset, idx) => (
                      <tr key={idx} className="hover:bg-brand-bg/10 transition-colors">
                        <td className="py-3 px-4 flex flex-wrap items-center gap-1.5 align-middle">
                          {itemset.items.map((item, itemIdx) => (
                            <span key={itemIdx} className="bg-white border border-gray-200 text-brand-dark px-2.5 py-1 rounded-lg">
                              {item}
                            </span>
                          ))}
                        </td>
                        <td className="py-3 px-4 text-center text-brand-dark">
                          {Math.round(itemset.support * 2000)} lần
                        </td>
                        <td className="py-3 px-4 text-right text-[#C18676] font-black">
                          {(itemset.support * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                    {filteredItemsets.length === 0 && (
                      <tr>
                        <td colSpan={3} className="text-center py-8 text-gray-500 font-medium">
                          Không tìm thấy tập sản phẩm phổ biến nào khớp.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {/* Analysis Note / Suggestion */}
            <div className="bg-[#554841]/5 p-5 rounded-2xl border border-[#554841]/10 text-xs text-brand-dark space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-[#554841]">
                <BarChart2 className="w-4 h-4 text-brand-accent animate-pulse" />
                Gợi ý chiến lược kinh doanh từ phân tích Apriori:
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-brand-text-secondary font-medium">
                <li>
                  <strong>Gói Combo Sản Phẩm (Product Bundling):</strong> Các cặp sản phẩm có <strong>Lift &gt; 1.5</strong> thể hiện xu hướng mua kèm rất mạnh. Nên đóng gói chung các sản phẩm này thành gói Combo và giảm giá nhẹ (ví dụ: 5-10%) để tăng doanh thu.
                </li>
                <li>
                  <strong>Bố trí kệ hàng & Giao diện (Layout Optimization):</strong> Đặt các sản phẩm trong vế trái và vế phải cạnh nhau trên các khu vực trưng bày hoặc ở mục &quot;Sản phẩm thường được mua cùng nhau&quot; trên trang chi tiết sản phẩm.
                </li>
                <li>
                  <strong>Chiến dịch Email Marketing:</strong> Khi khách hàng mua sản phẩm ở vế trái (Antecedent) nhưng chưa mua sản phẩm ở vế phải (Consequent), hãy tự động gửi voucher khuyến mãi cho sản phẩm vế phải sau 1-2 ngày.
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-gray-500 font-medium border border-dashed border-gray-200 rounded-2xl">
            Nhấn nút <strong className="text-brand-dark">&quot;Chạy phân tích liên kết&quot;</strong> ở trên để bắt đầu mô phỏng và tính toán các luật kết hợp sản phẩm.
          </div>
        )}
      </div>
    </div>
  );
}


const getTierBadgeClass = (tier: string) => {
  switch (tier?.trim().toLowerCase()) {
    case "bronze": 
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "silver": 
      return "bg-slate-100 text-slate-700 border-slate-300";
    case "gold": 
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "platinum": 
      return "bg-cyan-50 text-cyan-700 border-cyan-200";
    default: 
      return "bg-gray-50 text-gray-500 border-gray-200";
  }
};

const getTierTranslation = (tier: string) => {
  switch (tier?.trim().toLowerCase()) {
    case "bronze": return "Đồng";
    case "silver": return "Bạc";
    case "gold": return "Vàng";
    case "platinum": return "Bạch Kim";
    default: return "Tất cả";
  }
};

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"orders" | "products" | "categories" | "vouchers" | "analytics">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [vouchers, setVouchers] = useState<any[]>([]);
  
  // Filtering and searching orders
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  
  const [loadingData, setLoadingData] = useState(true);
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const [isVouModalOpen, setIsVouModalOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<any | null>(null);

  // Status transitions indicators
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);


  const refreshData = async () => {
    setLoadingData(true);
    try {
      const cats = await apiFetch<Category[]>("/categories");
      setCategories(cats);

      const prodsRes = await apiFetch<{ products: Product[] }>("/products?limit=100");
      setProducts(prodsRes.products);

      const ords = await apiFetch<Order[]>("/orders");
      setOrders(ords);

      const vts = await apiFetch<any[]>("/vouchers");
      setVouchers(vts);
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "Admin") {
      router.push("/");
      return;
    }

    Promise.resolve().then(() => {
      refreshData();
    });
  }, [user, authLoading, router]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      await apiFetch(`/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus })
      });
      const updatedOrders = await apiFetch<Order[]>("/orders");
      setOrders(updatedOrders);
    } catch (err) {
      console.error("Failed to update status:", err);
      alert("Cập nhật trạng thái thất bại.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;
    try {
      await apiFetch(`/products/${productId}`, {
        method: "DELETE"
      });
      setProducts(products.filter(p => p.id !== productId));
    } catch (err) {
      console.error("Failed to delete product:", err);
      alert("Xóa sản phẩm thất bại.");
    }
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const openEditCatModal = (cat: Category) => {
    setSelectedCategory(cat);
    setIsCatModalOpen(true);
  };

  const openCreateCatModal = () => {
    setSelectedCategory(null);
    setIsCatModalOpen(true);
  };

  const handleDeleteCategory = async (catId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa danh mục này?")) return;
    try {
      await apiFetch(`/categories/${catId}`, {
        method: "DELETE"
      });
      setCategories(categories.filter(c => c.id !== catId));
    } catch (err) {
      console.error("Failed to delete category:", err);
      alert(err instanceof Error ? err.message : "Xóa danh mục thất bại.");
    }
  };

  const handleToggleVoucher = async (voucherId: string) => {
    try {
      await apiFetch(`/vouchers/${voucherId}/toggle`, {
        method: "PUT"
      });
      refreshData();
    } catch (err) {
      console.error("Failed to toggle voucher:", err);
      alert("Cập nhật trạng thái voucher thất bại.");
    }
  };

  const handleDeleteVoucher = async (voucherId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa mã giảm giá này?")) return;
    try {
      await apiFetch(`/vouchers/${voucherId}`, {
        method: "DELETE"
      });
      setVouchers(vouchers.filter(v => v.id !== voucherId));
    } catch (err) {
      console.error("Failed to delete voucher:", err);
      alert("Xóa voucher thất bại.");
    }
  };


  if (authLoading || (user && user.role !== "Admin")) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin w-12 h-12 text-brand-accent" />
      </div>
    );
  }

  // Removed unused translateStatus

  const getStatusColor = (status: string) => {
    switch (status.trim().toLowerCase()) {
      case "pending": return "text-amber-600 bg-amber-50 border-amber-100";
      case "processing": return "text-blue-600 bg-blue-50 border-blue-100";
      case "shipped": return "text-cyan-600 bg-cyan-50 border-cyan-100";
      case "delivered": return "text-emerald-600 bg-emerald-50 border-emerald-100";
      case "paymentreceived": return "text-violet-600 bg-violet-50 border-violet-100";
      case "cancelled": return "text-red-600 bg-red-50 border-red-100";
      default: return "text-gray-600 bg-gray-50 border-gray-100";
    }
  };

  const filteredOrders = orders.filter((order) => {
    // Status filter
    if (orderStatusFilter !== "All" && order.status.trim().toLowerCase() !== orderStatusFilter.toLowerCase()) {
      return false;
    }
    // Search query filter (Order ID, Customer Name, Phone)
    if (orderSearchQuery.trim()) {
      const query = orderSearchQuery.toLowerCase().trim();
      const matchId = order.id.toLowerCase().includes(query);
      const matchName = order.customerName.toLowerCase().includes(query);
      const matchPhone = order.customerPhone.toLowerCase().includes(query);
      return matchId || matchName || matchPhone;
    }
    return true;
  });

  const exportToCSV = () => {
    const headers = [
      "Mã đơn hàng",
      "Ngày mua",
      "Khách hàng",
      "Số điện thoại",
      "Địa chỉ giao hàng",
      "Tổng thanh toán",
      "Trạng thái"
    ];

    const rows = filteredOrders.map((order) => [
      order.id,
      new Date(order.orderDate).toLocaleString("vi-VN"),
      order.customerName,
      `'${order.customerPhone}`, // Prefix single quote to prevent Excel from stripping leading zeros
      order.shippingAddress.replace(/"/g, '""'), // Escape quotes
      order.totalAmount,
      translateOrderStatus(order.status)
    ]);

    const csvContent = 
      "\uFEFF" + // UTF-8 BOM
      [headers.join(","), ...rows.map(row => row.map(val => `"${val}"`).join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Ely_Orders_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 w-full">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-dark">Trang Quản Trị Hệ Thống</h1>
          <p className="text-brand-text-secondary mt-1">Quản lý kho sản phẩm và trạng thái đơn đặt hàng.</p>
        </div>
        
        {activeTab === "products" && (
          <button 
            onClick={openCreateModal}
            className="inline-flex items-center bg-brand-dark text-white font-bold px-6 py-3 rounded-2xl shadow-md hover:bg-brand-accent transition-all hover:scale-105 active:scale-95 text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-2" /> Thêm sản phẩm
          </button>
        )}
        {activeTab === "categories" && (
          <button 
            onClick={openCreateCatModal}
            className="inline-flex items-center bg-brand-dark text-white font-bold px-6 py-3 rounded-2xl shadow-md hover:bg-brand-accent transition-all hover:scale-105 active:scale-95 text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-2" /> Thêm danh mục
          </button>
        )}
        {activeTab === "vouchers" && (
          <button 
            onClick={() => { setSelectedVoucher(null); setIsVouModalOpen(true); }}
            className="inline-flex items-center bg-brand-dark text-white font-bold px-6 py-3 rounded-2xl shadow-md hover:bg-brand-accent transition-all hover:scale-105 active:scale-95 text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-2" /> Thêm voucher
          </button>
        )}
      </div>


      {/* Tabs Menu */}
      <div className="flex space-x-2 border-b border-gray-200 mb-8 pb-px">
        <button
          onClick={() => setActiveTab("orders")}
          className={`relative pb-3 px-4 text-sm font-bold transition-colors cursor-pointer ${
            activeTab === "orders"
              ? "text-brand-dark"
              : "text-gray-400 hover:text-brand-dark"
          }`}
        >
          Quản lý đơn hàng ({orders.length})
          {activeTab === "orders" && (
            <motion.span
              layoutId="tab-indicator"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-dark rounded-full"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab("products")}
          className={`relative pb-3 px-4 text-sm font-bold transition-colors cursor-pointer ${
            activeTab === "products"
              ? "text-brand-dark"
              : "text-gray-400 hover:text-brand-dark"
          }`}
        >
          Quản lý sản phẩm ({products.length})
          {activeTab === "products" && (
            <motion.span
              layoutId="tab-indicator"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-dark rounded-full"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab("categories")}
          className={`relative pb-3 px-4 text-sm font-bold transition-colors cursor-pointer ${
            activeTab === "categories"
              ? "text-brand-dark"
              : "text-gray-400 hover:text-brand-dark"
          }`}
        >
          Quản lý danh mục ({categories.length})
          {activeTab === "categories" && (
            <motion.span
              layoutId="tab-indicator"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-dark rounded-full"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab("vouchers")}
          className={`relative pb-3 px-4 text-sm font-bold transition-colors cursor-pointer ${
            activeTab === "vouchers"
              ? "text-brand-dark"
              : "text-gray-400 hover:text-brand-dark"
          }`}
        >
          Quản lý Voucher ({vouchers.length})
          {activeTab === "vouchers" && (
            <motion.span
              layoutId="tab-indicator"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-dark rounded-full"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab("analytics")}
          className={`relative pb-3 px-4 text-sm font-bold transition-colors cursor-pointer ${
            activeTab === "analytics"
              ? "text-brand-dark"
              : "text-gray-400 hover:text-brand-dark"
          }`}
        >
          Thống kê doanh thu
          {activeTab === "analytics" && (
            <motion.span
              layoutId="tab-indicator"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-dark rounded-full"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
            />
          )}
        </button>
      </div>


      {loadingData ? (
        <div className="flex justify-center items-center py-24 bg-white rounded-[32px] border border-brand-accent/5 shadow-sm">
          <Loader2 className="animate-spin w-10 h-10 text-brand-accent" />
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {activeTab === "orders" ? (
            /* Orders Tab */
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="bg-white rounded-[32px] shadow-sm border border-brand-accent/5 overflow-hidden"
            >
              {/* Filter and Tool Bar */}
              <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-brand-bg/5">
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-center">
                  {/* Search Input */}
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Tìm kiếm mã đơn, khách hàng, SĐT..."
                      value={orderSearchQuery}
                      onChange={(e) => setOrderSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-brand-accent text-brand-dark"
                    />
                  </div>

                  {/* Status Filter Dropdown */}
                  <div className="relative w-full sm:w-48">
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="w-full pl-3 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-brand-accent font-semibold text-brand-dark cursor-pointer appearance-none"
                    >
                      <option value="All">Tất cả trạng thái ({orders.length})</option>
                      <option value="Pending">Chờ xử lý</option>
                      <option value="Processing">Đang xử lý</option>
                      <option value="Shipped">Đang vận chuyển</option>
                      <option value="Delivered">Đã giao hàng</option>
                      <option value="PaymentReceived">Đã nhận tiền (COD)</option>
                      <option value="Cancelled">Đã hủy</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-3 w-3.5 h-3.5 pointer-events-none text-brand-dark" />
                  </div>
                </div>

                {/* CSV Export Button */}
                <button
                  onClick={exportToCSV}
                  disabled={filteredOrders.length === 0}
                  className="w-full md:w-auto inline-flex items-center justify-center bg-brand-dark text-white font-bold px-5 py-2.5 rounded-xl shadow-sm hover:bg-brand-accent transition-all hover:scale-105 active:scale-95 text-xs cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5 mr-2" />
                  Xuất Excel/CSV ({filteredOrders.length})
                </button>
              </div>

              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="bg-brand-bg/40 text-brand-dark font-bold text-xs uppercase tracking-wider border-b border-gray-100">
                      <th className="py-4 px-6">Đơn hàng</th>
                      <th className="py-4 px-6">Khách hàng</th>
                      <th className="py-4 px-6">Sản phẩm</th>
                      <th className="py-4 px-6">Tổng tiền</th>
                      <th className="py-4 px-6">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-brand-bg/10 transition-colors">
                        {/* ID & Date */}
                        <td className="py-4 px-6 align-top">
                          <span className="font-bold text-brand-dark text-xs block truncate max-w-[120px]">{order.id}</span>
                          <span className="text-xs text-brand-text-secondary mt-1 block">
                            {new Date(order.orderDate).toLocaleString("vi-VN", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </span>
                        </td>
                        
                        {/* Customer Info */}
                        <td className="py-4 px-6 align-top max-w-[200px]">
                          <span className="font-semibold text-brand-dark block truncate">{order.customerName}</span>
                          <span className="text-xs text-brand-text-secondary mt-0.5 block">{order.customerPhone}</span>
                          <span className="text-xs text-brand-text-secondary mt-1 block line-clamp-2">{order.shippingAddress}</span>
                        </td>

                        {/* Order Items */}
                        <td className="py-4 px-6 align-top max-w-[300px]">
                          <div className="space-y-2">
                            {order.orderItems.map((item) => (
                              <div key={item.id} className="flex gap-2 items-center">
                                {item.product && (
                                  <div className="relative w-8 h-10 bg-gray-50 rounded overflow-hidden flex-shrink-0">
                                    <Image
                                      src={item.product.imageUrl}
                                      alt={item.product.name}
                                      fill
                                      className="object-cover"
                                    />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-brand-dark truncate max-w-[220px]">
                                    {item.product?.name || "Sản phẩm"}
                                  </p>
                                  <p className="text-[10px] text-brand-text-secondary">
                                    {item.color && `Màu: ${item.color}`} {item.size && `| Size: ${item.size}`} | SL: {item.quantity}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>

                        {/* Total Amount */}
                        <td className="py-4 px-6 align-top font-bold text-brand-dark">
                          {order.totalAmount.toLocaleString("vi-VN")}₫
                        </td>

                        {/* Status Select Dropdown */}
                        <td className="py-4 px-6 align-top">
                          <div className="relative inline-block text-left">
                            {updatingOrderId === order.id ? (
                              <div className="flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs text-gray-500 bg-gray-50">
                                <Loader2 className="animate-spin w-3.5 h-3.5" /> Đang cập nhật...
                              </div>
                            ) : (
                              <select
                                value={order.status}
                                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                className={`appearance-none font-bold border rounded-full text-xs py-1.5 pl-3 pr-8 focus:outline-none cursor-pointer ${getStatusColor(order.status)}`}
                              >
                                <option value="Pending">Chờ xử lý</option>
                                <option value="Processing">Đang xử lý</option>
                                <option value="Shipped">Đang vận chuyển</option>
                                <option value="Delivered">Đã giao hàng</option>
                                {order.paymentMethod === "COD" && (
                                  <option value="PaymentReceived">Đã nhận tiền</option>
                                )}
                                <option value="Cancelled">Đã hủy</option>
                              </select>
                            )}
                            {updatingOrderId !== order.id && (
                              <ChevronDown className="absolute right-2.5 top-2.5 w-3.5 h-3.5 pointer-events-none text-brand-dark" />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {orders.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 font-medium">
                    Chưa có đơn hàng nào được đặt.
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 font-medium">
                    Không tìm thấy đơn hàng nào khớp với bộ lọc.
                  </div>
                ) : null}
              </div>
            </motion.div>
          ) : activeTab === "products" ? (
            /* Products Tab */
            <motion.div
              key="products"

              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="bg-white rounded-[32px] shadow-sm border border-brand-accent/5 overflow-hidden"
            >
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="bg-brand-bg/40 text-brand-dark font-bold text-xs uppercase tracking-wider border-b border-gray-100">
                      <th className="py-4 px-6">Ảnh</th>
                      <th className="py-4 px-6">Tên sản phẩm</th>
                      <th className="py-4 px-6">Danh mục</th>
                      <th className="py-4 px-6">Giá bán</th>
                      <th className="py-4 px-6">Kho</th>
                      <th className="py-4 px-6 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {products.map((product) => {
                      const categoryName = categories.find(c => c.id === product.categoryId)?.name || product.categoryId;
                      return (
                        <tr key={product.id} className="hover:bg-brand-bg/10 transition-colors">
                          {/* Product Image */}
                          <td className="py-4 px-6">
                            <div className="relative w-12 h-16 bg-gray-50 rounded-xl overflow-hidden shadow-sm">
                              <Image
                                src={product.imageUrl}
                                alt={product.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          </td>

                          {/* Product Details */}
                          <td className="py-4 px-6 font-bold text-brand-dark max-w-[250px] truncate">
                            <span className="block truncate">{product.name}</span>
                            {product.isNew && (
                              <span className="inline-block mt-1 bg-brand-accent/15 text-brand-accent text-[9px] font-extrabold px-1.5 py-0.5 rounded-md uppercase">
                                MỚI
                              </span>
                            )}
                          </td>

                          {/* Category */}
                          <td className="py-4 px-6 text-brand-text-secondary font-medium">
                            {categoryName}
                          </td>

                          {/* Prices */}
                          <td className="py-4 px-6 font-bold text-brand-dark">
                            <span className="block">{product.price.toLocaleString("vi-VN")}₫</span>
                            {product.originalPrice > product.price && (
                              <span className="text-xs text-gray-400 line-through font-normal block mt-0.5">
                                {product.originalPrice.toLocaleString("vi-VN")}₫
                              </span>
                            )}
                          </td>

                          {/* Stock */}
                          <td className="py-4 px-6 align-middle">
                            <span className={`font-semibold ${product.stock <= 5 ? 'text-red-500 font-extrabold' : 'text-brand-dark'}`}>
                              {product.stock}
                            </span>
                            {product.stock === 0 && (
                              <span className="text-[10px] text-red-500 font-bold block mt-0.5 uppercase">Hết hàng</span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-6 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => openEditModal(product)}
                                className="p-2 border border-gray-200 hover:border-brand-dark hover:text-brand-dark text-gray-500 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                                aria-label="Chỉnh sửa sản phẩm"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                className="p-2 border border-red-100 hover:border-red-500 hover:text-red-500 text-red-400 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                                aria-label="Xóa sản phẩm"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                
                {products.length === 0 && (
                  <div className="text-center py-16 text-gray-500 font-medium">
                    Chưa có sản phẩm nào trong cửa hàng.
                  </div>
                )}
              </div>
            </motion.div>
          ) : activeTab === "categories" ? (
            /* Categories Tab */
            <motion.div
              key="categories"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="bg-white rounded-[32px] shadow-sm border border-brand-accent/5 overflow-hidden"
            >
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="bg-brand-bg/40 text-brand-dark font-bold text-xs uppercase tracking-wider border-b border-gray-100">
                      <th className="py-4 px-6">Ảnh đại diện</th>
                      <th className="py-4 px-6">Tên danh mục</th>
                      <th className="py-4 px-6">Slug / URL</th>
                      <th className="py-4 px-6">Mô tả</th>
                      <th className="py-4 px-6 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {categories.map((cat) => (
                      <tr key={cat.id} className="hover:bg-brand-bg/10 transition-colors">
                        {/* Category Image */}
                        <td className="py-4 px-6">
                          <div className="relative w-16 h-12 bg-gray-50 rounded-xl overflow-hidden shadow-sm">
                            <Image
                              src={cat.imageUrl || "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80"}
                              alt={cat.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        </td>

                        {/* Category Name */}
                        <td className="py-4 px-6 font-bold text-brand-dark">
                          {cat.name}
                        </td>

                        {/* Slug */}
                        <td className="py-4 px-6 text-gray-500 font-mono text-xs">
                          {cat.slug || cat.id}
                        </td>

                        {/* Description */}
                        <td className="py-4 px-6 text-brand-text-secondary max-w-[350px] truncate" title={cat.description || ""}>
                          {cat.description || "Chưa có mô tả."}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditCatModal(cat)}
                              className="p-2 border border-gray-200 hover:border-brand-dark hover:text-brand-dark text-gray-500 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                              aria-label="Chỉnh sửa danh mục"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="p-2 border border-red-100 hover:border-red-500 hover:text-red-500 text-red-400 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                              aria-label="Xóa danh mục"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {categories.length === 0 && (
                  <div className="text-center py-16 text-gray-500 font-medium">
                    Chưa có danh mục nào.
                  </div>
                )}
              </div>
            </motion.div>
          ) : activeTab === "vouchers" ? (
            /* Vouchers Tab */
            <motion.div
              key="vouchers"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="bg-white rounded-[32px] shadow-sm border border-brand-accent/5 overflow-hidden"
            >
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="bg-brand-bg/40 text-brand-dark font-bold text-xs uppercase tracking-wider border-b border-gray-100">
                      <th className="py-4 px-6">Mã Voucher</th>
                      <th className="py-4 px-6">Loại giảm giá</th>
                      <th className="py-4 px-6">Giá trị giảm</th>
                      <th className="py-4 px-6">Đơn tối thiểu</th>
                      <th className="py-4 px-6">Lượt sử dụng</th>
                      <th className="py-4 px-6">Hiệu lực</th>
                      <th className="py-4 px-6">Hạng áp dụng</th>
                      <th className="py-4 px-6">Trạng thái</th>
                      <th className="py-4 px-6 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {vouchers.map((v) => (
                      <tr key={v.id} className="hover:bg-brand-bg/10 transition-colors">
                        <td className="py-4 px-6 font-extrabold text-brand-dark select-all">
                          {v.code}
                        </td>
                        <td className="py-4 px-6 font-medium text-brand-text-secondary">
                          {v.discountType === "Percentage" ? "Phần trăm (%)" : "Cố định (₫)"}
                        </td>
                        <td className="py-4 px-6 font-bold text-brand-dark">
                          {v.discountType === "Percentage" ? `${v.discountValue}%` : `${v.discountValue.toLocaleString("vi-VN")}₫`}
                          {v.maxDiscountAmount && ` (Tối đa ${v.maxDiscountAmount.toLocaleString("vi-VN")}₫)`}
                        </td>
                        <td className="py-4 px-6 font-medium text-brand-dark">
                          {v.minOrderAmount.toLocaleString("vi-VN")}₫
                        </td>
                        <td className="py-4 px-6 font-semibold text-brand-dark">
                          {v.usageCount} / {v.usageLimit ?? "∞"}
                        </td>
                        <td className="py-4 px-6 text-xs text-brand-text-secondary">
                          {new Date(v.startDate).toLocaleDateString("vi-VN")} - {new Date(v.endDate).toLocaleDateString("vi-VN")}
                        </td>
                        <td className="py-4 px-6 font-bold text-xs whitespace-nowrap">
                          <span className={`px-2.5 py-1 border rounded-full font-bold whitespace-nowrap ${getTierBadgeClass(v.targetTier)}`}>
                            {getTierTranslation(v.targetTier)}
                          </span>
                        </td>
                        <td className="py-4 px-6 whitespace-nowrap">
                          <span className={`px-3 py-1 border text-xs font-bold rounded-full whitespace-nowrap ${
                            v.isActive 
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                              : "bg-red-50 text-red-600 border-red-100"
                          }`}>
                            {v.isActive ? "Đang chạy" : "Đã dừng"}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleToggleVoucher(v.id)}
                              className={`px-3 py-1.5 border font-bold text-xs rounded-xl transition-all cursor-pointer ${
                                v.isActive
                                  ? "border-amber-200 text-amber-600 hover:bg-amber-50"
                                  : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                              }`}
                            >
                              {v.isActive ? "Dừng" : "Chạy"}
                            </button>
                            <button
                              onClick={() => handleDeleteVoucher(v.id)}
                              className="p-2 border border-red-100 hover:border-red-500 hover:text-red-500 text-red-400 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                              aria-label="Xóa voucher"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {vouchers.length === 0 && (
                  <div className="text-center py-16 text-gray-500 font-medium">
                    Chưa có mã giảm giá nào.
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* Analytics Tab */
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="w-full"
            >
              <AdminAnalytics products={products} />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Product Create/Edit Modal */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={refreshData}
        product={selectedProduct}
        categories={categories}
      />

      {/* Category Create/Edit Modal */}
      <CategoryModal
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        onSave={refreshData}
        category={selectedCategory}
      />

      {/* Voucher Create/Edit Modal */}
      <VoucherModal
        isOpen={isVouModalOpen}
        onClose={() => setIsVouModalOpen(false)}
        onSave={refreshData}
        voucher={selectedVoucher}
      />
    </main>
  );
}

