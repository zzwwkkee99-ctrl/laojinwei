import React, { useEffect, useMemo, useState } from 'react';
import { Save, Search, X } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { EmptyState, InlineAlert, TableSkeleton } from '@/components/UiStates';
import type { ProductCategory, ProductItem } from '@shared/domain/types';

interface DraftRow {
  priceYuan: string;
  flashPriceYuan: string;
  isFlashSale: boolean;
  commissionPct: string;
  stockWarehouse: string;
  stockWudadao: string;
  stockYupinxuan: string;
}

const CAT_FILTERS: Array<{ id: 'all' | ProductCategory; label: string }> = [
  { id: 'all', label: '全部分类' },
  { id: 'classic', label: '传统津味' },
  { id: 'gift', label: '礼赠雅集' },
  { id: 'portable', label: '便携冷泡' },
  { id: 'collab', label: '津门文创' },
];

export function ProductsStockView() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, DraftRow>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await adminApi.products();
      setProducts(res.products);
      const nextDrafts: Record<string, DraftRow> = {};
      for (const p of res.products) {
        nextDrafts[p.id] = {
          priceYuan: (p.priceCents / 100).toFixed(2),
          flashPriceYuan: p.flashPriceCents ? (p.flashPriceCents / 100).toFixed(2) : '',
          isFlashSale: p.isFlashSale,
          commissionPct: String(Math.round(p.commissionRate * 100)),
          stockWarehouse: String(p.stockWarehouse),
          stockWudadao: String(p.stockWudadao),
          stockYupinxuan: String(p.stockYupinxuan),
        };
      }
      setDrafts(nextDrafts);
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const updateField = (id: string, field: keyof DraftRow, val: string | boolean) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: val },
    }));
  };

  const isRowDirty = (p: ProductItem, d?: DraftRow) => {
    if (!d) return false;
    return (
      d.priceYuan !== (p.priceCents / 100).toFixed(2) ||
      d.flashPriceYuan !== (p.flashPriceCents ? (p.flashPriceCents / 100).toFixed(2) : '') ||
      d.isFlashSale !== p.isFlashSale ||
      d.commissionPct !== String(Math.round(p.commissionRate * 100)) ||
      d.stockWarehouse !== String(p.stockWarehouse) ||
      d.stockWudadao !== String(p.stockWudadao) ||
      d.stockYupinxuan !== String(p.stockYupinxuan)
    );
  };

  const handleSave = async (p: ProductItem) => {
    const d = drafts[p.id];
    if (!d) return;
    setSavingId(p.id);
    setFeedback(null);
    try {
      await adminApi.updateProduct(p.id, {
        priceCents: Math.round(Number(d.priceYuan) * 100),
        flashPriceCents: d.flashPriceYuan.trim()
          ? Math.round(Number(d.flashPriceYuan) * 100)
          : null,
        isFlashSale: d.isFlashSale,
        commissionRate: Number(d.commissionPct) / 100,
        stockWarehouse: Number(d.stockWarehouse),
        stockWudadao: Number(d.stockWudadao),
        stockYupinxuan: Number(d.stockYupinxuan),
      });
      setFeedback({
        type: 'ok',
        text: `已保存「${p.name}」的定价、秒杀互斥开关及三仓独立库存（操作已写入审计日志）。`,
      });
      await loadProducts();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setSavingId(null);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.spec.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [products, categoryFilter, searchQuery]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heritage text-xl font-bold text-[#162B25]">茶品定价与三仓隔离库存</h2>
        <p className="text-xs text-[#56655F] mt-0.5">
          总仓快递池、五大道茶社池、御品轩旗舰馆池物理隔离，实时同步至微信端茶坊并防止超卖串货。
        </p>
      </div>

      {/* Enterprise Filter & Search Toolbar */}
      <div className="card-admin rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {CAT_FILTERS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                categoryFilter === cat.id
                  ? 'bg-[#162B25] text-white'
                  : 'bg-[#F5F6F4] text-[#56655F] hover:text-[#162B25]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#56655F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索茶品名称或规格..."
            className="w-full rounded-lg border border-[#D8DDD7] bg-[#F5F6F4]/60 pl-8 pr-8 py-1.5 text-xs text-[#162B25]"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="清空茶品搜索"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#56655F] hover:text-[#162B25]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {loading && products.length === 0 ? (
        <TableSkeleton rows={6} cols={8} />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          title="没有符合条件的茶品"
          description="请清除搜索词或切换分类查看全部 SKU 库存池。"
          actionLabel="重置筛选"
          onAction={() => {
            setSearchQuery('');
            setCategoryFilter('all');
          }}
        />
      ) : (
        <div className="card-admin rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                <tr>
                  <th className="px-4 py-3 font-medium">茶品 / 规格</th>
                  <th className="px-3 py-3 font-medium">零售价(元)</th>
                  <th className="px-3 py-3 font-medium">秒杀互斥</th>
                  <th className="px-3 py-3 font-medium">佣金(%)</th>
                  <th className="px-3 py-3 font-medium">总仓快递</th>
                  <th className="px-3 py-3 font-medium">五大道自提</th>
                  <th className="px-3 py-3 font-medium">御品轩自提</th>
                  <th className="px-4 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFEA] tabular-nums">
                {filteredProducts.map((p) => {
                  const d = drafts[p.id];
                  if (!d) return null;
                  const dirty = isRowDirty(p, d);
                  return (
                    <tr
                      key={p.id}
                      className={dirty ? 'bg-[#FDFBF5]' : 'hover:bg-[#F5F6F4]/60'}
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#162B25] flex items-center gap-2">
                          <span>{p.name}</span>
                          {dirty && (
                            <span className="text-[10px] font-semibold text-[#A98140]">
                              · 未保存
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#56655F] mt-0.5">
                          {p.categoryLabel} · {p.spec}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          step="0.01"
                          value={d.priceYuan}
                          onChange={(e) => updateField(p.id, 'priceYuan', e.target.value)}
                          className="w-20 rounded-md border border-[#D8DDD7] bg-white px-2 py-1.5 text-xs font-mono"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={d.isFlashSale}
                            onChange={(e) => updateField(p.id, 'isFlashSale', e.target.checked)}
                            className="accent-[#A83B2E] w-4 h-4"
                          />
                          <input
                            type="number"
                            step="0.01"
                            placeholder="秒杀价"
                            value={d.flashPriceYuan}
                            onChange={(e) => updateField(p.id, 'flashPriceYuan', e.target.value)}
                            className="w-18 rounded-md border border-[#D8DDD7] bg-white px-1.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          min={0}
                          max={25}
                          value={d.commissionPct}
                          onChange={(e) => updateField(p.id, 'commissionPct', e.target.value)}
                          className="w-14 rounded-md border border-[#D8DDD7] bg-white px-2 py-1.5 text-xs font-mono"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          min={0}
                          value={d.stockWarehouse}
                          onChange={(e) => updateField(p.id, 'stockWarehouse', e.target.value)}
                          className="w-16 rounded-md border border-[#D8DDD7] bg-white px-2 py-1.5 text-xs font-mono"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          min={0}
                          value={d.stockWudadao}
                          onChange={(e) => updateField(p.id, 'stockWudadao', e.target.value)}
                          className="w-16 rounded-md border border-[#D8DDD7] bg-white px-2 py-1.5 text-xs font-mono"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          min={0}
                          value={d.stockYupinxuan}
                          onChange={(e) => updateField(p.id, 'stockYupinxuan', e.target.value)}
                          className="w-16 rounded-md border border-[#D8DDD7] bg-white px-2 py-1.5 text-xs font-mono"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={savingId === p.id}
                          onClick={() => handleSave(p)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 press-tactile ${
                            dirty
                              ? 'bg-[#25604D] text-white hover:bg-[#1d4d3d]'
                              : 'bg-[#162B25] text-[#F8F6F1] hover:bg-[#25604D]'
                          }`}
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{savingId === p.id ? '保存中' : '保存'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
