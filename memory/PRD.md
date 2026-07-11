# BlasterVPS2 — Telegram VPS/RDP Store Bot

## Latest Revision (Jan 2026): Stock Management Overhaul

### Perubahan Konsep

**Stock VPS** sekarang **AUTO** dari quota REAL seluruh token DigitalOcean:
- Admin **TIDAK BOLEH** edit Stock VPS manual.
- Admin menekan tombol **🔄 Update Stock VPS** → bot menghitung ulang `SUM(quota.available)` dari SELURUH `ProviderApi` yang `enabled=true` dan `provider=digitalocean`, menyimpan ke `Setting.vpsStock`, log ke `StockHistory`, dan mem-post postingan **BARU** ke channel stock.
- Banner User, Dashboard, dan menu BUY VPS membaca `Setting.vpsStock` dari MongoDB (bukan provider) → realtime tanpa restart bot.

**Stock RDP** tetap **MANUAL** (Edit Stock RDP oleh admin).

**BUY VPS** membaca stock dari MongoDB (`Setting.vpsStock`). Jika 0 → user tidak boleh order (live provider probe DIHAPUS dari buy flow).

### Data Flow

```
Provider (DigitalOcean tokens)
        ↓  admin tekan 🔄 Update Stock VPS
        ↓
   MongoDB (Setting.vpsStock)  ← single source of truth
        ↓
Banner User / Dashboard / Buy Menu
        ↓
     BUY VPS  →  Invoice  →  Payment
```

## File Utama yang Dimodifikasi

| File | Perubahan |
|---|---|
| `src/services/stockService.js` | + `refreshVpsStockFromProviders()`, + `postVpsAutoUpdate()`, `setStockByAdmin('vps')` diblokir |
| `src/keyboards/admin.js` | Tombol `🔄 Update Stock VPS` menggantikan `📦 Edit Stock VPS` |
| `src/handlers/adminHandler.js` | + `refreshStockVps()`, `startEditStock('vps')` diblokir, `showStockMenu` menampilkan breakdown per-token |
| `src/Bot.js` | + action `a:stock:refresh:vps` |
| `src/handlers/orderHandler.js` | Live `liveHealthCheckPool()` probe untuk VPS DIHAPUS — hanya baca MongoDB |
| `tests/stock.refresh.test.js` | 9 test baru, semua PASS |

## Fitur Lain (Tidak Berubah)

- State Machine order (waiting_payment → processing → success)
- Auto-provision VPS (DigitalOcean, AWS, Linode, Azure)
- Auto RDP delivery (manual by admin)
- Admin Panel single-message editMessage
- User Panel single-message editMessage
- Channel Auto Post (Catalog + Stock update)
- Callback handling, session store, anti-spam
- Reward Center, Promo Center, Referral System
- Payment Gateway (AutoGoPay QRIS, Binance Pay)
- Currency conversion, i18n, backup/export

## Testing

```bash
node tests/stock.refresh.test.js   # 9/9 pass — new stock refresh flow
node tests/provider.test.js        # existing provider reusability tests
```

## Backlog

- P2: Auto-trigger `refreshVpsStockFromProviders()` on ProviderApi add/delete (currently manual button push required).
- P2: Show refresh timestamp in User banner ("Last synced: HH:MM WIB").
