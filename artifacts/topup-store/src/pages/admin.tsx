import { useState, useEffect, useRef } from "react";
import { Pencil, Trash2, Plus, X, Save, ChevronDown, ChevronUp, Lock, Eye, EyeOff, ShieldCheck, Upload, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { useUpload } from "@workspace/object-storage-web";

const ADMIN_PASSWORD = "monza123";
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

function ImageUploader({ currentUrl, onUploaded }: { currentUrl: string; onUploaded: (url: string) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, isUploading, progress } = useUpload({
    basePath: `${BASE}/api/storage`,
    onSuccess: (res) => {
      const fullUrl = `${BASE}/api/storage${res.objectPath}`;
      onUploaded(fullUrl);
      toast({ title: "✅ GAMBAR TERUPLOAD", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    },
    onError: () => {
      toast({ title: "❌ UPLOAD GAGAL", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    },
  });

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadFile(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="w-20 h-20 border-[2px] border-black bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
          {currentUrl ? (
            <img src={currentUrl} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="h-8 w-8 text-gray-400" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-4 py-2 border-[2px] border-black bg-white font-black uppercase text-sm brutal-shadow-sm hover-brutal transition-all disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            {isUploading ? `MENGUPLOAD ${progress}%...` : "UPLOAD GAMBAR"}
          </button>
          <p className="text-xs font-bold text-gray-500 uppercase">JPG, PNG, WEBP maks 10MB</p>
        </div>
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

type Denomination = {
  id: number;
  label: string;
  amount: number;
  price: number;
  bonus: string | null;
};

type Product = {
  id: number;
  name: string;
  category: string;
  categorySlug: string;
  description: string;
  imageUrl: string;
  publisher: string;
  isPopular: boolean;
  isNew: boolean;
  denominations: Denomination[];
};

async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(`/api/admin/products`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function updateProduct(id: number, data: Partial<Product>): Promise<Product> {
  const res = await fetch(`${BASE}/api/admin/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal menyimpan");
  return res.json();
}

async function deleteProduct(id: number): Promise<void> {
  const res = await fetch(`${BASE}/api/admin/products/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Gagal menghapus");
}

async function createProduct(data: Omit<Product, "id">): Promise<Product> {
  const res = await fetch(`${BASE}/api/admin/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal membuat produk");
  return res.json();
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}

function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState(false);

  const submit = () => {
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem("admin_unlocked", "1");
      onUnlock();
    } else {
      setError(true);
      setTimeout(() => setError(false), 1500);
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className={`bg-white border-[3px] border-black brutal-shadow-lg p-10 w-full max-w-sm transition-all ${error ? "translate-x-2 -translate-x-2" : ""}`}>
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-primary border-[3px] border-black p-3 brutal-shadow-sm">
            <Lock className="h-7 w-7" strokeWidth={3} />
          </div>
          <h2 className="text-3xl font-black uppercase">ADMIN</h2>
        </div>
        <div className="space-y-4">
          <Label className="font-black uppercase">Password</Label>
          <div className="relative">
            <Input
              type={show ? "text" : "password"}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="Masukkan password..."
              className={`h-14 border-[3px] rounded-none font-black text-lg brutal-shadow-sm ${error ? "border-red-500" : "border-black"}`}
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-4 top-1/2 -translate-y-1/2"
            >
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {error && <p className="text-red-600 font-black uppercase text-sm">Password salah!</p>}
          <Button
            onClick={submit}
            className="w-full h-14 rounded-none border-[3px] border-black bg-primary text-black font-black uppercase text-lg brutal-shadow hover-brutal transition-all"
          >
            MASUK
          </Button>
        </div>
      </div>
    </div>
  );
}

function DenomEditor({
  denoms,
  onChange,
}: {
  denoms: Denomination[];
  onChange: (d: Denomination[]) => void;
}) {
  const update = (idx: number, field: keyof Denomination, value: string | number | null) => {
    const next = denoms.map((d, i) => (i === idx ? { ...d, [field]: value } : d));
    onChange(next);
  };

  const remove = (idx: number) => onChange(denoms.filter((_, i) => i !== idx));

  const add = () => {
    const newId = denoms.length > 0 ? Math.max(...denoms.map((d) => d.id)) + 1 : 1;
    onChange([...denoms, { id: newId, label: "", amount: 0, price: 0, bonus: null }]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="font-black uppercase text-sm">Denominasi & Harga</Label>
        <button
          type="button"
          onClick={add}
          className="flex items-center gap-1 text-xs font-black uppercase bg-primary border-[2px] border-black px-2 py-1 brutal-shadow-sm hover-brutal transition-all"
        >
          <Plus className="h-3 w-3" /> Tambah
        </button>
      </div>
      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {denoms.map((d, i) => (
          <div key={d.id} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center bg-[#fafaf8] border-[2px] border-black p-2 brutal-shadow-sm">
            <div>
              <div className="text-[10px] font-black uppercase mb-1">Label</div>
              <Input
                value={d.label}
                onChange={(e) => update(i, "label", e.target.value)}
                className="h-8 text-xs border-[2px] border-black rounded-none font-bold"
                placeholder="86 Diamond"
              />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase mb-1">Harga (Rp)</div>
              <Input
                type="number"
                value={d.price}
                onChange={(e) => update(i, "price", Number(e.target.value))}
                className="h-8 text-xs border-[2px] border-black rounded-none font-bold"
              />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase mb-1">Bonus</div>
              <Input
                value={d.bonus ?? ""}
                onChange={(e) => update(i, "bonus", e.target.value || null)}
                className="h-8 text-xs border-[2px] border-black rounded-none font-bold"
                placeholder="Opsional"
              />
            </div>
            <div className="flex flex-col gap-1 mt-4">
              <button
                type="button"
                onClick={() => {
                  if (i === 0) return;
                  const next = [...denoms];
                  [next[i - 1], next[i]] = [next[i], next[i - 1]];
                  onChange(next);
                }}
                disabled={i === 0}
                className="p-1 border-[2px] border-black bg-white disabled:opacity-30 hover:bg-gray-100 transition-colors"
              >
                <ChevronUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (i === denoms.length - 1) return;
                  const next = [...denoms];
                  [next[i + 1], next[i]] = [next[i], next[i + 1]];
                  onChange(next);
                }}
                disabled={i === denoms.length - 1}
                className="p-1 border-[2px] border-black bg-white disabled:opacity-30 hover:bg-gray-100 transition-colors"
              >
                <ChevronDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                className="p-1.5 border-[2px] border-black bg-red-500 text-white hover:bg-red-600 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
        {denoms.length === 0 && (
          <div className="text-center py-4 font-bold text-sm text-gray-500 border-[2px] border-dashed border-gray-300">
            Belum ada denominasi
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({
  product,
  onSaved,
  onDeleted,
  onMoveUp,
  onMoveDown,
}: {
  product: Product;
  onSaved: (p: Product) => void;
  onDeleted: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Product>({ ...product });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (field: keyof Product, value: unknown) => setForm((f) => ({ ...f, [field]: value }));

  const save = async () => {
    setSaving(true);
    try {
      const updated = await updateProduct(product.id, form);
      onSaved(updated);
      toast({ title: "✅ TERSIMPAN", description: `${form.name} berhasil diperbarui.`, className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    } catch {
      toast({ title: "❌ GAGAL", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setDeleting(true);
    try {
      await deleteProduct(product.id);
      onDeleted();
      toast({ title: "🗑️ DIHAPUS", description: `${product.name} berhasil dihapus.`, className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    } catch {
      toast({ title: "❌ GAGAL HAPUS", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="border-[3px] border-black bg-white brutal-shadow">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-[#fffbea] transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-4">
          <img
            src={product.imageUrl || `https://ui-avatars.com/api/?name=${product.name}&background=random&size=80`}
            alt={product.name}
            className="w-12 h-12 object-cover border-[2px] border-black"
          />
          <div>
            <div className="font-black uppercase">{product.name}</div>
            <div className="text-xs font-bold text-gray-500 uppercase">{product.category} · {product.denominations.length} paket</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {product.isPopular && <span className="bg-primary border-[2px] border-black text-[10px] font-black px-2 py-0.5 uppercase">HOT</span>}
          {product.isNew && <span className="bg-blue-500 text-white border-[2px] border-black text-[10px] font-black px-2 py-0.5 uppercase">NEW</span>}
          <button type="button" onClick={(e) => { e.stopPropagation(); onMoveUp?.(); }}
  disabled={!onMoveUp}
  className="p-1 border-[2px] border-black bg-white disabled:opacity-30 hover:bg-gray-100 transition-colors">
  <ChevronUp className="h-3 w-3" />
</button>
<button type="button" onClick={(e) => { e.stopPropagation(); onMoveDown?.(); }}
  disabled={!onMoveDown}
  className="p-1 border-[2px] border-black bg-white disabled:opacity-30 hover:bg-gray-100 transition-colors">
  <ChevronDown className="h-3 w-3" />
</button>
          
          
          {open ? <ChevronUp className="h-5 w-5" strokeWidth={3} /> : <ChevronDown className="h-5 w-5" strokeWidth={3} />}
        </div>
      </div>

      {open && (
        <div className="border-t-[3px] border-black p-5 space-y-5 bg-[#fafaf8]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="font-black uppercase text-xs">Nama Produk</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" />
            </div>
            <div className="space-y-1">
              <Label className="font-black uppercase text-xs">Publisher</Label>
              <Input value={form.publisher} onChange={(e) => set("publisher", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" />
            </div>
            <div className="space-y-1">
              <Label className="font-black uppercase text-xs">Kategori</Label>
              <Input value={form.category} onChange={(e) => set("category", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" />
            </div>
            <div className="space-y-1">
              <Label className="font-black uppercase text-xs">Category Slug</Label>
              <Input value={form.categorySlug} onChange={(e) => set("categorySlug", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" />
            </div>
            <div className="space-y-1 md:col-span-2">
              <Label className="font-black uppercase text-xs">Deskripsi</Label>
              <Input value={form.description} onChange={(e) => set("description", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" />
            </div>
            <div className="space-y-1 md:col-span-2">
              <Label className="font-black uppercase text-xs">Gambar Produk</Label>
              <ImageUploader currentUrl={form.imageUrl} onUploaded={(url) => set("imageUrl", url)} />
              <Input value={form.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} className="h-8 border-[2px] border-black rounded-none font-bold text-xs" placeholder="atau tempel URL gambar..." />
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isPopular} onChange={(e) => set("isPopular", e.target.checked)} className="w-5 h-5 border-[2px] border-black" />
                <span className="font-black uppercase text-sm">HOT / Popular</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isNew} onChange={(e) => set("isNew", e.target.checked)} className="w-5 h-5 border-[2px] border-black" />
                <span className="font-black uppercase text-sm">NEW</span>
              </label>
            </div>
          </div>

          <DenomEditor denoms={form.denominations} onChange={(d) => set("denominations", d)} />

          <div className="flex items-center justify-between pt-2 border-t-[2px] border-black">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className={`flex items-center gap-2 px-4 py-2 border-[2px] border-black font-black uppercase text-sm brutal-shadow-sm hover-brutal transition-all ${confirmDelete ? "bg-red-600 text-white" : "bg-white hover:bg-red-100"}`}
            >
              <Trash2 className="h-4 w-4" />
              {confirmDelete ? "YAKIN HAPUS?" : "HAPUS"}
            </button>
            <Button
              onClick={save}
              disabled={saving}
              className="flex items-center gap-2 h-10 px-6 rounded-none border-[2px] border-black bg-primary text-black font-black uppercase brutal-shadow-sm hover-brutal transition-all"
            >
              <Save className="h-4 w-4" />
              {saving ? "MENYIMPAN..." : "SIMPAN"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function AddProductModal({ onCreated, onClose }: { onCreated: (p: Product) => void; onClose: () => void }) {
  const blank: Omit<Product, "id"> = {
    name: "", category: "", categorySlug: "", description: "", imageUrl: "", publisher: "",
    isPopular: false, isNew: false, denominations: [],
  };
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const set = (field: keyof typeof blank, value: unknown) => setForm((f) => ({ ...f, [field]: value }));

  const save = async () => {
    if (!form.name || !form.category || !form.publisher) {
      toast({ title: "❌ LENGKAPI DATA", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
      return;
    }
    setSaving(true);
    try {
      const created = await createProduct(form);
      onCreated(created);
      toast({ title: "✅ PRODUK DITAMBAHKAN", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
      onClose();
    } catch {
      toast({ title: "❌ GAGAL MENAMBAHKAN", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white border-[3px] border-black brutal-shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b-[3px] border-black bg-primary">
          <h3 className="text-xl font-black uppercase">Tambah Produk Baru</h3>
          <button onClick={onClose} className="border-[2px] border-black bg-white p-1.5 brutal-shadow-sm hover-brutal transition-all"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="font-black uppercase text-xs">Nama Produk *</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" placeholder="Mobile Legends" />
            </div>
            <div className="space-y-1">
              <Label className="font-black uppercase text-xs">Publisher *</Label>
              <Input value={form.publisher} onChange={(e) => set("publisher", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" placeholder="Moonton" />
            </div>
            <div className="space-y-1">
              <Label className="font-black uppercase text-xs">Kategori *</Label>
              <Input value={form.category} onChange={(e) => set("category", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" placeholder="Mobile Legends" />
            </div>
            <div className="space-y-1">
              <Label className="font-black uppercase text-xs">Category Slug *</Label>
              <Input value={form.categorySlug} onChange={(e) => set("categorySlug", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" placeholder="mobile_legends" />
            </div>
            <div className="space-y-1 md:col-span-2">
              <Label className="font-black uppercase text-xs">Deskripsi</Label>
              <Input value={form.description} onChange={(e) => set("description", e.target.value)} className="h-10 border-[2px] border-black rounded-none font-bold" placeholder="Deskripsi produk..." />
            </div>
            <div className="space-y-1 md:col-span-2">
              <Label className="font-black uppercase text-xs">Gambar Produk</Label>
              <ImageUploader currentUrl={form.imageUrl} onUploaded={(url) => set("imageUrl", url)} />
              <Input value={form.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} className="h-8 border-[2px] border-black rounded-none font-bold text-xs" placeholder="atau tempel URL gambar..." />
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isPopular} onChange={(e) => set("isPopular", e.target.checked)} className="w-5 h-5" />
                <span className="font-black uppercase text-sm">HOT</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isNew} onChange={(e) => set("isNew", e.target.checked)} className="w-5 h-5" />
                <span className="font-black uppercase text-sm">NEW</span>
              </label>
            </div>
          </div>
          <DenomEditor denoms={form.denominations} onChange={(d) => set("denominations", d)} />
          <div className="flex justify-end gap-3 pt-2 border-t-[2px] border-black">
            <Button onClick={onClose} variant="outline" className="h-10 rounded-none border-[2px] border-black font-black uppercase">Batal</Button>
            <Button onClick={save} disabled={saving} className="h-10 px-6 rounded-none border-[2px] border-black bg-primary text-black font-black uppercase brutal-shadow-sm hover-brutal transition-all">
              {saving ? "MENYIMPAN..." : "TAMBAHKAN"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

type Transaction = {
  id: number;
  orderId: string;
  productName: string;
  denominationLabel: string;
  denominationPrice: number;
  targetId: string;
  targetServer: string | null;
  customerEmail: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
};

async function fetchTransactions(): Promise<Transaction[]> {
  const res = await fetch(`/api/transactions`);
  return res.json();
}

async function updateTransaction(id: number, data: Partial<Transaction>): Promise<Transaction> {
  const res = await fetch(`/api/transactions/admin/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal update");
  return res.json();
}

async function deleteTransaction(id: number): Promise<void> {
  const res = await fetch(`/api/transactions/admin/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Gagal hapus");
}

function TransactionManager() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Transaction>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchTransactions().then(txs => {
      setTransactions([...txs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    }).finally(() => setLoading(false));
  }, []);

  const filtered = transactions.filter(t =>
    t.orderId.toLowerCase().includes(search.toLowerCase()) ||
    t.productName.toLowerCase().includes(search.toLowerCase()) ||
    t.customerEmail.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (id: number) => {
    try {
      const updated = await updateTransaction(id, editForm);
      setTransactions(prev => prev.map(t => t.id === id ? updated : t));
      setEditingId(null);
      toast({ title: "✅ TRANSAKSI DIPERBARUI", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    } catch {
      toast({ title: "❌ GAGAL UPDATE", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirmDeleteId !== id) { setConfirmDeleteId(id); return; }
    try {
      await deleteTransaction(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      setConfirmDeleteId(null);
      toast({ title: "🗑️ TRANSAKSI DIHAPUS", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    } catch {
      toast({ title: "❌ GAGAL HAPUS", variant: "destructive", className: "border-[3px] border-black rounded-none brutal-shadow font-black" });
    }
  };

  const statusColors: Record<string, string> = {
    pending: "bg-orange-500 text-white",
    processing: "bg-blue-600 text-white",
    success: "bg-emerald-400 text-black",
    failed: "bg-red-500 text-white",
  };

  return (
    <div className="space-y-4">
      <Input
        placeholder="CARI ORDER ID / PRODUK / EMAIL..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="h-12 border-[3px] border-black rounded-none font-black uppercase brutal-shadow text-base"
      />

      {loading ? (
        <div className="text-center py-16 font-black uppercase text-xl">MEMUAT DATA...</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(t => (
            <div key={t.id} className="border-[3px] border-black bg-white brutal-shadow">
              {editingId === t.id ? (
                <div className="p-5 space-y-4 bg-[#fafaf8]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label className="font-black uppercase text-xs">Status</Label>
                      <select
                        value={editForm.status ?? t.status}
                        onChange={(e) => setEditForm(f => ({ ...f, status: e.target.value }))}
                        className="w-full h-10 border-[2px] border-black rounded-none font-bold px-3 mt-1"
                      >
                        <option value="pending">PENDING</option>
                        <option value="processing">PROCESSING</option>
                        <option value="success">SUCCESS</option>
                        <option value="failed">FAILED</option>
                      </select>
                    </div>
                    <div>
                      <Label className="font-black uppercase text-xs">Customer Email</Label>
                      <Input
                        value={editForm.customerEmail ?? t.customerEmail}
                        onChange={(e) => setEditForm(f => ({ ...f, customerEmail: e.target.value }))}
                        className="h-10 border-[2px] border-black rounded-none font-bold mt-1"
                      />
                    </div>
                    <div>
                      <Label className="font-black uppercase text-xs">Target ID</Label>
                      <Input
                        value={editForm.targetId ?? t.targetId}
                        onChange={(e) => setEditForm(f => ({ ...f, targetId: e.target.value }))}
                        className="h-10 border-[2px] border-black rounded-none font-bold mt-1"
                      />
                    </div>
                    <div>
                      <Label className="font-black uppercase text-xs">Target Server</Label>
                      <Input
                        value={editForm.targetServer ?? t.targetServer ?? ""}
                        onChange={(e) => setEditForm(f => ({ ...f, targetServer: e.target.value }))}
                        className="h-10 border-[2px] border-black rounded-none font-bold mt-1"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2 border-t-[2px] border-black">
                    <Button onClick={() => handleSave(t.id)} className="h-10 px-6 rounded-none border-[2px] border-black bg-primary text-black font-black uppercase brutal-shadow-sm hover-brutal">
                      <Save className="h-4 w-4 mr-2" /> SIMPAN
                    </Button>
                    <Button onClick={() => setEditingId(null)} variant="outline" className="h-10 px-4 rounded-none border-[2px] border-black font-black uppercase">
                      BATAL
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between p-4 gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-2 mb-1">
                      <span className="text-[10px] font-black uppercase bg-black text-white px-2 py-0.5">{t.orderId}</span>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 border-[2px] border-black ${statusColors[t.status] ?? "bg-gray-200"}`}>{t.status.toUpperCase()}</span>
                    </div>
                    <div className="font-black uppercase truncate">{t.productName} — {t.denominationLabel}</div>
                    <div className="text-xs font-bold text-gray-500 uppercase">{t.customerEmail} · {t.targetId}{t.targetServer ? `/${t.targetServer}` : ""}</div>
                    <div className="text-xs font-bold mt-1">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(t.denominationPrice)}
                      {" · "}
                      {new Date(t.createdAt).toLocaleString('id-ID')}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      onClick={() => { setEditingId(t.id); setEditForm({}); }}
                      className="p-2 border-[2px] border-black bg-white hover:bg-primary transition-colors brutal-shadow-sm"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className={`p-2 border-[2px] border-black transition-colors brutal-shadow-sm ${confirmDeleteId === t.id ? "bg-red-600 text-white" : "bg-white hover:bg-red-100"}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-16 font-black uppercase text-gray-400 border-[3px] border-dashed border-gray-300">
              Tidak ada transaksi ditemukan
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem("admin_unlocked") === "1");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [activeTab, setActiveTab] = useState<"products" | "transactions">("products");

  useEffect(() => {
    if (!unlocked) return;
    setLoading(true);
    fetchProducts().then(setProducts).finally(() => setLoading(false));
  }, [unlocked]);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const logout = () => {
    sessionStorage.removeItem("admin_unlocked");
    setUnlocked(false);
  };

  if (!unlocked) return <PasswordGate onUnlock={() => setUnlocked(true)} />;

  return (
    <div className="pb-16 space-y-6">
      {showAdd && (
        <AddProductModal
          onCreated={(p) => setProducts((prev) => [p, ...prev])}
          onClose={() => setShowAdd(false)}
        />
      )}

      {/* Header */}
      <div className="bg-primary border-[3px] border-black brutal-shadow-lg p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-black border-[3px] border-black p-2 brutal-shadow-sm">
            <ShieldCheck className="h-8 w-8 text-primary" strokeWidth={3} />
          </div>
          <div>
            <h1 className="text-4xl font-black uppercase">ADMIN PANEL</h1>
            <p className="font-bold text-sm uppercase">{products.length} produk terdaftar</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {activeTab === "products" && (
            <Button
              onClick={() => setShowAdd(true)}
              className="h-11 px-5 rounded-none border-[3px] border-black bg-black text-primary font-black uppercase brutal-shadow hover-brutal transition-all flex items-center gap-2"
            >
              <Plus className="h-5 w-5" strokeWidth={3} /> PRODUK BARU
            </Button>
          )}
          <Button
            onClick={logout}
            variant="outline"
            className="h-11 px-5 rounded-none border-[3px] border-black bg-white font-black uppercase brutal-shadow hover-brutal transition-all"
          >
            KELUAR
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-[3px] border-black brutal-shadow w-fit">
        <button
          onClick={() => setActiveTab("products")}
          className={`px-6 py-3 font-black uppercase text-sm border-r-[3px] border-black transition-colors ${activeTab === "products" ? "bg-primary" : "bg-white hover:bg-gray-100"}`}
        >
          PRODUK
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={`px-6 py-3 font-black uppercase text-sm transition-colors ${activeTab === "transactions" ? "bg-primary" : "bg-white hover:bg-gray-100"}`}
        >
          TRANSAKSI
        </button>
      </div>

      {/* Products Tab */}
      {activeTab === "products" && (
        <>
          <div className="relative">
            <Input
              placeholder="CARI PRODUK..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 border-[3px] border-black rounded-none font-black uppercase brutal-shadow text-base"
            />
          </div>
          {loading ? (
            <div className="text-center py-24 font-black uppercase text-xl">MEMUAT DATA...</div>
          ) : (
            <div className="space-y-3">
              {filtered.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onSaved={(updated) => setProducts((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))}
                  onDeleted={() => setProducts((prev) => prev.filter((x) => x.id !== p.id))}
                  onMoveUp={i === 0 ? undefined : async () => {
                    const next = [...products];
                    const realIdx = products.findIndex((x) => x.id === p.id);
                    [next[realIdx - 1], next[realIdx]] = [next[realIdx], next[realIdx - 1]];
                    setProducts(next);
                    await fetch(`/api/admin/products/reorder`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ ids: next.map((x) => x.id) }),
                    });
                  }}
                  onMoveDown={i === filtered.length - 1 ? undefined : async () => {
                    const next = [...products];
                    const realIdx = products.findIndex((x) => x.id === p.id);
                    [next[realIdx + 1], next[realIdx]] = [next[realIdx], next[realIdx + 1]];
                    setProducts(next);
                    await fetch(`/api/admin/products/reorder`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ ids: next.map((x) => x.id) }),
                    });
                  }}
                />
              ))}
              {filtered.length === 0 && (
                <div className="text-center py-16 font-black uppercase text-gray-400 border-[3px] border-dashed border-gray-300">
                  Tidak ada produk ditemukan
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Transactions Tab */}
      {activeTab === "transactions" && <TransactionManager />}
    </div>
  );
}