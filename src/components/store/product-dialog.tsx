"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";
import { formatDA } from "@/lib/format";
import { waLink, productInquiryMessage } from "@/lib/whatsapp";
import { productImages } from "@/lib/gallery";
import {
  productName,
  productDescription,
  productNames,
} from "@/lib/i18n";
import { useSiteSettings, useLocale } from "@/components/store/settings-provider";
import { WhatsAppIcon } from "@/components/icons";
import type { Product } from "@/lib/types";

export function ProductDialog() {
  const product = useUI((s) => s.selectedProduct);
  const setSelectedProduct = useUI((s) => s.setSelectedProduct);

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && setSelectedProduct(null)}>
      <DialogContent className="max-h-[92vh] w-[calc(100vw-2rem)] sm:max-w-4xl overflow-y-auto border-border bg-card p-0 sm:rounded-3xl">
        {/* key resets gallery + quantity whenever a different product is opened */}
        {product && <ProductDialogInner key={product.id} product={product} />}
      </DialogContent>
    </Dialog>
  );
}

function ProductDialogInner({ product }: { product: Product }) {
  const s = useSiteSettings();
  const { t, locale } = useLocale();
  const add = useCart((st) => st.add);
  const setSelectedProduct = useUI((st) => st.setSelectedProduct);
  const [qty, setQty] = useState(1);

  const images = productImages(product);
  const [active, setActive] = useState(0);
  const activeImage = images[Math.min(active, images.length - 1)];

  const close = () => setSelectedProduct(null);
  const name = productName(product, locale);
  const description = productDescription(product, locale);

  const handleAdd = () => {
    add(
      {
        productId: product.id,
        name: product.name,
        names: productNames(product),
        price: product.price,
        image: product.image,
        stock: product.stock,
      },
      qty
    );
    toast.success(t("addedToast").replace("{name}", `${qty} × ${name}`), {
      action: { label: t("viewCart"), onClick: () => useUI.getState().setCartOpen(true) },
    });
    close();
  };

  const categoryLabel = s.categories.find((c) => c.id === product.category)?.label ?? product.category;

  return (
    <div className="grid gap-0 md:grid-cols-[1.05fr_1fr]">
      {/* ------------------------------ Gallery ------------------------------ */}
      <div className="flex flex-col gap-4 bg-muted/50 p-5 md:p-8 dark:bg-transparent">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-sidebar">
          <Image
            src={activeImage}
            alt={`${name}${images.length > 1 ? ` — ${active + 1}/${images.length}` : ""}`}
            fill
            sizes="(max-width: 768px) 90vw, 45vw"
            className="object-contain p-6 md:p-10"
          />
          {product.badge && (
            <span className="absolute start-4 top-4 rounded-full bg-brand px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">
              {product.badge}
            </span>
          )}
          {images.length > 1 && (
            <span className="absolute end-4 top-4 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
              {active + 1} / {images.length}
            </span>
          )}
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto pb-1">
            {images.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${name} — ${i + 1}/${images.length}`}
                aria-pressed={i === active}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-sidebar transition-all ${
                  i === active
                    ? "border-brand ring-2 ring-brand/40"
                    : "border-border opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="64px" className="object-contain p-1.5" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ------------------------------ Details ------------------------------ */}
      <div className="flex flex-col gap-4 p-5 md:gap-5 md:p-8">
        <DialogHeader className="space-y-0 gap-2 text-start">
          {/* Brand · category + rating */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-light">
              {product.brand} · {categoryLabel}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <Star className="h-3.5 w-3.5 fill-amber-600 dark:fill-amber-400" />
              {product.rating.toFixed(1)}
              <span className="font-normal text-muted-foreground">
                ({product.reviewsCount} {t("reviews")})
              </span>
            </span>
          </div>

          <DialogTitle className="text-xl font-black leading-tight text-foreground sm:text-2xl">
            {name}
          </DialogTitle>

          {/* Price block */}
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-black text-foreground">{formatDA(product.price)}</span>
            {product.oldPrice && (
              <>
                <span className="text-sm font-medium text-muted-foreground line-through">
                  {formatDA(product.oldPrice)}
                </span>
                <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-600 dark:text-red-400">
                  {t("saveLabel").replace("{amount}", formatDA(product.oldPrice - product.price))}
                </span>
              </>
            )}
          </div>

          {/* Stock status */}
          <div className="text-xs font-medium">
            {product.stock <= 0 ? (
              <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500 dark:bg-red-400" />
                {t("outOfStockContact")}
              </span>
            ) : product.stock <= 3 ? (
              <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                {t("hurryOnly").replace("{n}", String(product.stock))}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                {t("inStockShip")}
              </span>
            )}
          </div>
        </DialogHeader>

        <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </DialogDescription>

        {/* Perks */}
        <ul className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-secondary/60 p-3.5">
          {[
            { icon: BadgeCheck, label: t("perkAuthentic") },
            { icon: Truck, label: t("perkDelivery") },
            { icon: ShieldCheck, label: t("perkWarranty") },
          ].map((perk) => (
            <li
              key={perk.label}
              className="flex items-center gap-2 text-[11px] font-semibold leading-tight text-muted-foreground"
            >
              <perk.icon className="h-4 w-4 shrink-0 text-brand-light" />
              <span className="min-w-0 break-words">{perk.label}</span>
            </li>
          ))}
        </ul>

        {/* Qty + actions */}
        <div className="mt-auto space-y-3 pt-2">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center rounded-full border border-border bg-secondary">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid h-10 w-10 place-items-center text-muted-foreground hover:text-foreground"
                aria-label={t("qtyDecrease")}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold text-foreground">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="grid h-10 w-10 place-items-center text-muted-foreground hover:text-foreground"
                aria-label={t("qtyIncrease")}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className="whitespace-nowrap text-xs text-muted-foreground">
              {t("subtotal")}:{" "}
              <span className="font-bold text-foreground">{formatDA(product.price * qty)}</span>
            </span>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingCart className="h-4 w-4" />
              {t("addToCart")}
            </button>
            <a
              href={waLink(productInquiryMessage(product, locale), s.whatsappIntl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-wa/50 text-xs font-bold uppercase tracking-wider text-wa transition-colors hover:bg-wa/10"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {t("orderWhatsApp")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
