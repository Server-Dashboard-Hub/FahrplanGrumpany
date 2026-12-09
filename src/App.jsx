import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import {
    WEEKDAYS, WEEKDAYS_SHORT, MONTH_NAMES, MONTH_SHORT_NAMES, DRIVER_OPTIONS,
    DEFAULT_ETS2_COMPANIES, GOOGLE_PALETTE_GRID, FONT_OPTIONS, FLAG_LIST,
    DEC_ODD_WEEK_COLORS, DEC_EVEN_WEEK_COLORS
} from './constants';
import {
    getDriverFontClass, getDynamicFontSize, getCitySizeClass, getDynamicDoubleRouteFontSize,
    generateCalendarYear, repairYear, parseTimeToMins, parseHHMMSS2Mins,
    formatMinsToHHMMSS, parseRouteText, getMonthPositionData, calculateAbsoluteYFromMonth,
    resolveMediaUrl, isFridayThe13th, isEtsAnniversary
} from './utils';
import { DraggableSticker, StickerEditorPanel, CropModal } from './StickerSystem';
import GalleryModal from './GalleryModal';
import { ETS_CITIES_BY_FLAG } from './etsCities';

const APP_VERSION = "1.1.0"; // Bei jedem Update erhöhen!

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDK92zzLPC2M_TfyyfTsWlbO8OROPyWWgU",
  authDomain: "fahrplanoffiziell.firebaseapp.com",
  databaseURL: "https://fahrplanoffiziell-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "fahrplanoffiziell",
  storageBucket: "fahrplanoffiziell.firebasestorage.app",
  messagingSenderId: "547634143048",
  appId: "1:547634143048:web:3c1eb2b082394ed035dd7d"
};

const ALLOWED_EMAILS = [
  "johnlp1350@gmail.com",
  "stahmeln05@gmail.com"
];

const DEFAULT_RADIO_STATIONS = [
  { id: 'bollerwagen', name: 'Radio Bollerwagen', url: 'https://stream.ffn.de/radiobollerwagen/mp3-192/' },
  { id: 'radiodresden', name: 'Radio Dresden', url: 'https://web.radio.radiodresden.de/radiodresden-live/stream/mp3' },
  { id: 'fritzfm', name: 'FritzFM', url: 'https://dispatcher.rndfnk.com/rbb/fritz/live/mp3/mid' },
  { id: 'energysachsen', name: 'ENERGY Sachsen', url: 'https://streams-sachsen.energy.de/nrj-sachsen-live/mp3-192/homepage/' },
  { id: 'energyberlin', name: 'ENERGY Berlin', url: 'https://edge05.streamonkey.net/energy-berlin' },
  { id: 'rbb888', name: 'RBB 88.8', url: 'https://dispatcher.rndfnk.com/rbb/rbb888/live/mp3/mid' },
  { id: 'hitradiortl', name: 'Hitradio RTL Leipzig', url: 'https://web.radio.hitradio-rtl.de/hrrtl-leipzig/stream/mp3' },
  { id: 'jamfm', name: 'JAM FM Berlin', url: 'https://stream.jam.fm/jamfm-live/mp3-192' }
];

const INITIAL_ALL_COMPANIES = Array.from(new Set([
  ...DEFAULT_ETS2_COMPANIES,
  "AA", "ACC", "ACI SRL", "AeroBaltica", "Agrominta UAB", "Agronord", "Aria", "Ateria AS",
  "Auto di Alonso", "Balkan Loco", "Balteus Yachts", "Baltic Logistic Transport", "Baltic Metallurgy",
  "Baltomorsk", "Baltrak Lojistik", "Bâtisse", "BCP", "BHB La Raffinerie", "BHV", "Björk",
  "Boisserie Jean-Pierre", "Brawen Transport", "Cantiere Navale", "Cargotras", "Cemeltex",
  "Cesare Supermercato", "CGLA", "Chimi", "Chimex", "CNP", "Comoto", "Container Port",
  "Costruzione di Edifici", "Dans le Jardin", "Dobra Ferma", "Domdepo", "Drekkar Trans",
  "Dulcis", "Éco", "Eolo Lines", "Estonian Paper AS", "EuroAcres", "Euro Goodies", "Eurogoodies",
  "Evikši ZS", "Exomar", "Fallow Cargo", "Farm", "Fattoria Felice", "FCP", "Filgas",
  "Finnish Tyres", "FLE", "FUISpA", "Gallia Ferries", "Gasmer", "Globeur", "GNT",
  "Gomme du Monde", "Huilant", "IKA Bohag", "INI", "International Baltic Petroleum", "ITCC",
  "Kaarfor", "Kolico", "Konstnorr", "Ladoga Auto", "Lateds AS", "Latvijas Vagonu Rūpnīca",
  "Libellula", "Lindakäinen", "Lisette Logistics", "LKW", "LKW LOG", "Log n Stick", "Low Field",
  "Maatila Egres", "Marina", "MarmoSpA", "MS Stein", "MVM Carrière", "NBFC", "Nordic Cargo Handling",
  "Nordic Crown", "Nordic Steinbrot", "Norrfood", "Norrsken", "Noskonitta", "Nos Pâturages",
  "NS Chemicals", "NS Oil", "Nucléon", "Ocean Solution Group", "Õnnelik Talu", "Oțel Impecabil",
  "Petrin", "PIAC", "PK Medved", "Polar Fish", "Polaris Lines", "Polarislines", "Port de Conteneur",
  "Posped", "POSPED", "PP Chimica Italia", "QuadrelliSpA", "Quarry", "Radus", "Renar Logistik",
  "Renat", "Rimaf", "Rock Eater Quarry", "Rosmark", "Rump", "S.A.L. S.R.L.", "Sag & Tre",
  "Sanbuilders", "SANBUILDERS", "Scania", "SCS Paper", "Scout", "SellPlan", "SELLPLAN",
  "Severoatom", "Sininen Aurinko Logistiikka", "Spinelli", "Sporklift", "Stein Bruch", "Stokes",
  "STOKES", "Stomaena Roza", "Subse", "Supergrutter", "Suprema", "TE Logistica", "Terminal Container",
  "Tesoro Gustoso", "The Train Foundry", "Timber Turtle", "Tradeaux", "TRADEAUX", "Trade Market Istanbul",
  "Trameri", "TRAMERI", "Transinet", "TRANSINET", "Trasporti Mediterraneo", "TREE-ET", "TTK",
  "Ukko Voima", "Vanha Kivi", "Viljo Paperitehdas Oy", "Vilniaus Popieriaus Fabrikas", "Vitas Power",
  "Voitureux", "Volvo", "VPC", "VRM Oil", "WGCC", "Wilnet Transport", "Zelenye Polja"
])).sort((a,b) => a.localeCompare(b));

const GALLERY_IMAGES = [
    "achievement1.png", "advent1.gif", "advent2.gif", "advent3.gif", "advent4.gif",
    "agronord.png", "aluxion.png", "April.png", "aprilbg.jpg", "artemiahotel.png",
    "ateriaas.png", "August.png", "augustbg.jpeg",
    "autumndeco.png", "autumndeco10.png", "autumndeco11.png", "autumndeco12.gif", "autumndeco12.png",
    "autumndeco13.png", "autumndeco14.png", "autumndeco15.png", "autumndeco16.png", "autumndeco18.png",
    "autumndeco2.png", "autumndeco3.png", "autumndeco4.gif", "autumndeco5.gif", "autumndeco6.gif",
    "autumndeco7.gif", "autumndeco8.gif", "autumndeco9.gif", "autumndeco9.png", "autumundeco14.gif",
    "badge1.png", "badge2.png", "beer.gif", "betunija.png", "bhv.png", "blt.png",
    "byggpro.png", "cargotras.png", "cemeltex.png", "christmastree.png", "cnp.png",
    "containerport.png", "convoy1.png", "convoybanner2.png", "convoybanner3.png",
    "December.png", "decemberbg.jpg", "deco3.png", "domdepo.png", "drekkartrans.png",
    "ets2-logo.png", "ets2banner.png", "eumefa.png", "euroacres.png", "eurogoodies.png",
    "eurotrucksimulator2.png", "exomar.png", "fairylights.gif", "February.png", "februarybg.jpg",
    "feldbinder.png", "fireplace.gif", "firma.png", "fjoste.png", "fle.png", "flower1.gif",
    "gamescom2026.png", "garage.png", "gla.png", "gnt.png", "gru.png",
    "halloweenbanner.gif", "halloweenconvoy2026.png", "halloweendeco1.png", "happybirthday.png",
    "happyhalloween.gif", "happyhalloween2.gif", "happynewyear2026.gif", "helloaugust.gif",
    "helloseptember.gif", "itcc.png", "jahr2026.png", "januarbackground.png", "January.png",
    "januarybg.jpg", "jastuk.png", "July.png", "julybg.jpeg", "June.png", "junebg.jpg",
    "kaarfor.png", "kathode.png", "Konstnorr.png", "lukadunavia.png", "maatilaegres.png",
    "main-bg.jpg", "March.png", "marchbg.jpg", "Marina.png", "May.png", "maybg.avif",
    "mjoelnirmining.png", "msstein.png", "norserail.png", "November.png", "novemberbg.jpg",
    "ns chemicals.png", "nsoil.png", "nutrimolle.png", "October.png", "octoberbg.jpg",
    "PIAC.png", "polarfish.png", "posped.png", "primel.png", "primelogistic.png",
    "radio-logo.png", "renarlogistik.png", "RENAT.png", "rimaf.png", "rtlog.png",
    "russianfirma.png", "sanbuilders.png", "schlagerpiloten.gif", "schlagerpiloten.jpg",
    "scout.png", "sellplan.png", "September.png", "septemberbg.avif", "shuttlecola.png",
    "skogpaperworks.png", "snowflakes1.gif", "spinelli.png", "steinbruch.png", "subse.png",
    "summerdeco1.gif", "summerdeco2.gif", "summerdeco3.gif", "summerdeco4.gif", "summerdeco5.gif",
    "summerdeco6.gif", "summerdeco7.gif", "summerdeco8.gif", "summerdeco9.gif", "Suprema.png",
    "syllurgy.png", "tdc.png", "terminalcontainer.png", "tesarogustoso.png", "tmphalloween.png",
    "trameri.png", "transinet.png", "treeet.png", "trucky-logo.png", "tsatlas.png",
    "ukkovoima.png", "valnamoinenoy.png", "villameereszeit.png", "villameereszeitsterne.png",
    "Villco.png", "welcomejanuary.gif", "winterdeco 7.gif", "winterdeco1.gif",
    "winterdeco10.png", "winterdeco11.png", "winterdeco2.gif", "winterdeco3.gif",
    "winterdeco4.gif", "winterdeco5.gif", "winterdeco6.png", "winterdeco7.gif",
    "winterdeco8.png", "winterdeco9.png", "winterhello.gif", "wintersnow.png"
];

const ExtraStyles = () => (
    <style>{`
        @import url('https://fonts.googleapis.com/css2?family=National+Park:wght@400;600;700;800;900&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Konkhmer+Sleokchher&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Palanquin+Dark:wght@400;600;700;800&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Gabarito:wght@600;700;800;900&display=swap');

        .liquid-glass-nav-rounded {
            background: linear-gradient(135deg, rgba(24, 26, 38, 0.95) 0%, rgba(18, 19, 30, 0.96) 100%) !important;
            border: 1px solid rgba(255, 255, 255, 0.16) !important;
            border-radius: 26px !important;
            box-shadow:
                0 16px 40px rgba(0, 0, 0, 0.55),
                inset 0 1px 0 rgba(255, 255, 255, 0.2) !important;
            overflow: hidden;
        }
        .liquid-glass-nav-rounded::before {
            content: '';
            position: absolute;
            top: 0;
            left: 2.5rem;
            right: 2.5rem;
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.85), transparent);
            pointer-events: none;
            z-index: 20;
        }
        .liquid-glass-nav-rounded .liquid-glass-btn {
            background: rgba(255, 255, 255, 0.09) !important;
            border: 1px solid rgba(255, 255, 255, 0.22) !important;
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28) !important;
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
        .liquid-glass-nav-rounded .liquid-glass-btn:hover {
            background: linear-gradient(135deg, rgba(168, 85, 247, 0.32), rgba(236, 72, 153, 0.22)) !important;
            border-color: rgba(233, 213, 255, 0.75) !important;
            box-shadow: 0 4px 18px rgba(168, 85, 247, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.48) !important;
            transform: translateY(-1px);
        }
        .nav-tab-active {
            background: linear-gradient(135deg, rgba(147, 51, 234, 0.82) 0%, rgba(192, 38, 211, 0.78) 55%, rgba(225, 29, 72, 0.82) 100%) !important;
            color: #ffffff !important;
            border: 1px solid rgba(255, 255, 255, 0.5) !important;
            box-shadow: 0 4px 16px rgba(168, 85, 247, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.6) !important;
            backdrop-filter: blur(8px) !important;
        }

        .day-card-container:not(.is-frei-card):hover .day-block-top, 
        .day-card-container:not(.is-frei-card):hover .day-block-bottom { 
            filter: brightness(1.25) saturate(1.15) !important; 
            box-shadow: 0 0 20px rgba(168, 85, 247, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3) !important; 
            transform: translateY(-2px) !important; 
        }
        .day-card-container.is-frei-card:hover .day-block-top {
            filter: brightness(1.25) saturate(1.1) !important; 
            box-shadow: 0 0 20px rgba(168, 85, 247, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25) !important; 
            transform: translateY(-2px) !important; 
        }
        .day-card-container.is-frei-card:hover .day-block-bottom {
            filter: none !important;
            box-shadow: none !important;
            transform: none !important;
        }
        .main-menu-bg {
            background-image: linear-gradient(rgba(7, 8, 11, 0.45), rgba(7, 8, 11, 0.7)), url('${resolveMediaUrl('/Bilder/main-bg.jpg')}');
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
        }
        .single-line-banner-row {
            display: grid;
            grid-template-columns: 30px repeat(7, minmax(0, 1fr)) 30px;
            grid-template-rows: auto;
            align-items: stretch;
            gap: 8px;
        }

        @keyframes snowfall-left {
            0% {
                top: -20px;
                transform: translateX(0);
            }
            25% {
                transform: translateX(18px);
            }
            75% {
                transform: translateX(-12px);
            }
            100% {
                top: 105%;
                transform: translateX(8px);
            }
        }
        @keyframes snowfall-right {
            0% {
                top: -20px;
                transform: translateX(0);
            }
            30% {
                transform: translateX(-22px);
            }
            70% {
                transform: translateX(14px);
            }
            100% {
                top: 105%;
                transform: translateX(-6px);
            }
        }
        .december-snow-layer {
            position: absolute;
            inset: 0;
            pointer-events: none;
            overflow: hidden;
            z-index: 25;
        }
        .snow-flake {
            position: absolute;
            top: -20px;
            background: radial-gradient(circle, #ffffff 40%, rgba(255, 255, 255, 0.75) 75%, rgba(255, 255, 255, 0) 100%);
            border-radius: 50%;
            animation-iteration-count: infinite;
            animation-timing-function: linear;
        }
        .snow-flake.glow {
            box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.85);
        }
@keyframes save-pulse {
            0% {
                transform: scale(1);
                box-shadow: 0 0 0 0 rgba(168, 85, 247, 0);
            }
            35% {
                transform: scale(1.02);
                box-shadow: 0 0 20px 4px rgba(168, 85, 247, 0.6);
            }
            100% {
                transform: scale(1);
                box-shadow: 0 0 0 0 rgba(168, 85, 247, 0);
            }
        }
        .saved-animation {
            animation: save-pulse 1.5s ease-in-out !important;
            z-index: 50;
        }

        .gallery-item .delete-btn { display: none; }
        .gallery-item:hover .delete-btn { display: flex; }

        .day-card-other-month .day-block-top,
        .day-card-other-month .day-block-bottom {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            outline: none !important;
        }

        .weekday-header-box.is-hidden {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
            color: transparent !important;
        }

        /* === URLAUBS-KARTEN: Sanfter, angenehmer Hintergrund statt grellem Weiß === */
        .season-badge-bubble {
            background: linear-gradient(135deg, rgba(245, 240, 255, 0.75) 0%, rgba(230, 220, 250, 0.7) 100%) !important;
            border: 1px solid rgba(255,255,255,0.6) !important;
            box-shadow: 0 4px 18px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8) !important;
            color: #111827 !important;
            backdrop-filter: blur(10px) saturate(140%);
            -webkit-backdrop-filter: blur(10px) saturate(140%);
        }
        .season-badge-label {
            color: #6b21a8 !important;
        }

        .season-date-bubble {
            background: linear-gradient(135deg, rgba(245, 240, 255, 0.75) 0%, rgba(230, 220, 250, 0.7) 100%) !important;
            border: 1px solid rgba(255,255,255,0.6) !important;
            box-shadow: 0 4px 18px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8) !important;
            color: #111827 !important;
        }

        /* === FIX: Font-Clipping für Unterlängen (g, y, p, etc.) === */
        .font-preview-fix {
            padding-bottom: 4px;
            line-height: 1.6;
        }

        /* === SMOOTHER TAB-WECHSEL FADE IN / OUT === */
        .view-fade-wrapper {
            transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1), transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
            will-change: opacity, transform;
        }
        .view-fade-wrapper.is-fading-out {
            opacity: 0;
            transform: translateY(8px) scale(0.992);
            pointer-events: none;
        }
        .view-fade-wrapper.is-fading-in {
            opacity: 1;
            transform: translateY(0) scale(1);
        }


        
        /* === EDLE BANNER (Liquid Glass / Tiefe & Lichtkante) === */
        .banner-item {
            border-radius: 12px !important;
            border: 1px solid rgba(255, 255, 255, 0.28) !important;
            box-shadow:
                0 6px 18px rgba(0, 0, 0, 0.45),
                inset 0 1px 0 rgba(255, 255, 255, 0.45),
                inset 0 -1px 0 rgba(0, 0, 0, 0.35) !important;
            position: relative;
            overflow: hidden;
            transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), filter 0.2s ease, box-shadow 0.2s ease !important;
            letter-spacing: 0.03em;
        }
        .banner-item::before {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 55%, rgba(0, 0, 0, 0.25) 100%);
            pointer-events: none;
        }
        .banner-item:hover {
            transform: translateY(-1.5px) scale(1.005);
            filter: brightness(1.12);
            box-shadow:
                0 10px 24px rgba(0, 0, 0, 0.55),
                inset 0 1px 0 rgba(255, 255, 255, 0.6) !important;
        }
        .day-card-container {
            contain: layout style;
        }
        .is-today-card {
            position: relative;
            z-index: 20;
        }
        .is-today-card .day-block-top,
        .is-today-card:not(.is-frei-card) .day-block-bottom {
            box-shadow:
                0 0 0 2px rgba(255, 255, 255, 0.92),
                0 0 22px rgba(255, 255, 255, 0.28),
                inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
        }
        .liquid-glass-card,
        .liquid-glass-inner {
            backdrop-filter: blur(4px) !important;
            -webkit-backdrop-filter: blur(4px) !important;
        }
        @keyframes editModalFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes editModalFadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        @keyframes editModalPopIn {
            0% {
                opacity: 0;
                transform: translate3d(0, 10px, 0) scale(0.98);
            }
            100% {
                opacity: 1;
                transform: translate3d(0, 0, 0) scale(1);
            }
        }
        @keyframes editModalPopOut {
            0% {
                opacity: 1;
                transform: translate3d(0, 0, 0) scale(1);
            }
            100% {
                opacity: 0;
                transform: translate3d(0, 14px, 0) scale(0.96);
            }
        }
    `}</style>
);

const compressImageFile = (file, maxWidth = 1280, maxHeight = 720, quality = 0.75) => {
    return new Promise((resolve, reject) => {
        if (!file) return resolve('');
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                let width = img.width;
                let height = img.height;
                if (width > maxWidth || height > maxHeight) {
                    if (width / height > maxWidth / maxHeight) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    } else {
                        width = Math.round((width * maxHeight) / height);
                        height = maxHeight;
                    }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = (err) => reject(err);
        };
        reader.onerror = (err) => reject(err);
    });
};

function formatMinsToTHM(totalMins) {
    if (totalMins === 0 || isNaN(totalMins)) return "00m";
    const isNeg = totalMins < 0;
    const abs = Math.abs(totalMins);
    const hours = Math.floor(abs / 60);
    const mins = abs % 60;
    const mStr = String(mins).padStart(2, '0');
    let str = "";
    if (hours === 0) str = `${mins}m`;
    else str = `${hours}h ${mStr}m`;
    return isNeg ? `-${str}` : str;
}

function getBannerSizeClassBySpan(startIdx = 0, endIdx = 6) {
    const span = Math.max(1, (endIdx - startIdx) + 1);
    if (span === 1) return 'text-base sm:text-lg leading-tight font-black tracking-wide';
    // Ab 2 Tagen bis zur vollen Woche (Mo–So) bleibt die Schrift einheitlich groß & harmonisch
    return 'text-xl sm:text-2xl leading-snug font-black tracking-wide';
}

function formatDateToGerman(isoDateStr) {
    if (!isoDateStr) return '';
    const parts = isoDateStr.split('-');
    if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
    return isoDateStr;
}

function calculateCountdownToStart(startDate) {
    if (!startDate) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const start = new Date(startDate);
    const diffMs = start - today;
    const diffDays = Math.round(diffMs / 86400000);
    if (diffDays < 0) return null;
    if (diffDays === 0) return "🎉 Startet heute!";
    if (diffDays === 1) return "⏳ Morgen geht's los!";
    const weeks = Math.floor(diffDays / 7);
    const restDays = diffDays % 7;
    if (weeks > 0 && restDays > 0) return `⏳ In ${weeks} Wochen, ${restDays} Tagen`;
    if (weeks > 0) return `⏳ In ${weeks} Wochen`;
    return `⏳ In ${diffDays} Tagen`;
}

function FlagInputPicker({ flagValue, onSelectFlag, placeholder = "🇩🇪" }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const filtered = (FLAG_LIST || []).filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase()) || item.flag.includes(search)
    );
    return (
        <>
            <button type="button" onClick={() => { setOpen(true); setSearch(""); }}
                className="w-14 h-11 flex items-center justify-center bg-black/40 hover:bg-purple-900/40 border border-white/10 hover:border-purple-400 rounded-xl text-2xl transition-all shadow-inner cursor-pointer"
                title="Flagge suchen / auswählen">
                {flagValue || <span className="opacity-40 text-base">{placeholder}</span>}
            </button>
            {open && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[999999999]" onClick={() => setOpen(false)}>
                    <div className="bg-[#0e111a]/98 border border-purple-500/60 rounded-2xl shadow-2xl p-3 w-full max-w-md max-h-[75vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-white font-bold text-sm">Land auswählen</span>
                            <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white w-7 h-7 flex items-center justify-center"><i className="fas fa-times"></i></button>
                        </div>
                        <input type="text" autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Land suchen..."
                            className="w-full p-2 text-xs bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-purple-400 mb-2" />
                        <div className="flex-1 overflow-y-auto no-scrollbar space-y-1">
                            {filtered.length > 0 ? filtered.map((item, idx) => (
                                <button key={idx} type="button" onClick={() => { onSelectFlag(item.flag); setOpen(false); }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-purple-600/30 text-left text-xs transition-colors cursor-pointer">
                                    <span className="text-xl">{item.flag}</span>
                                    <span className="text-gray-200 truncate font-bold text-sm">{item.name}</span>
                                </button>
                            )) : (<div className="text-xs text-gray-400 text-center py-3">Kein Land gefunden</div>)}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function CompanyAutocompleteInput({ value, onChange, placeholder, companyLogos = {}, allCompanies = [] }) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);
    useEffect(() => {
        const handleClickOutside = (e) => { if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false); };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    const filtered = allCompanies.filter(comp => comp.toLowerCase().includes((value || '').toLowerCase()));
    return (
        <div className="relative w-full" ref={containerRef}>
            <input type="text" value={value} onFocus={() => setOpen(true)} onChange={(e) => { onChange(e.target.value); setOpen(true); }}
                className="w-full p-2.5 text-sm text-white font-semibold bg-white/5 border border-white/10 rounded-xl focus:border-purple-400 transition-all outline-none" placeholder={placeholder} />
            {open && filtered.length > 0 && (
                <div className="absolute top-full left-0 w-full mt-1.5 bg-[#0e111a]/98 border border-purple-500/50 rounded-2xl shadow-2xl z-[99999] max-h-48 overflow-y-auto p-1.5 backdrop-blur-2xl no-scrollbar divide-y divide-white/5">
                    {filtered.map((comp, idx) => (
                        <div key={idx} onMouseDown={() => { onChange(comp); setOpen(false); }}
                            className="p-2.5 cursor-pointer hover:bg-purple-900/40 rounded-xl flex items-center justify-between transition-colors text-sm">
                            <span className="text-white font-bold">{comp}</span>
                            {companyLogos[comp] && (<img src={resolveMediaUrl(companyLogos[comp])} alt={comp} className="h-5 max-w-[55px] object-contain drop-shadow" />)}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function CityAutocompleteInput({ value, onChange, onSelectCity, placeholder, allCities = [], className = "" }) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);
    useEffect(() => {
        const handleClickOutside = (e) => { if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false); };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    const search = (value || '').trim().toLowerCase();
    const filtered = allCities
        .filter(c => c.name.toLowerCase().includes(search))
        .slice(0, 40);

    return (
        <div className="relative w-full" ref={containerRef}>
            <input
                type="text"
                value={value}
                onFocus={() => setOpen(true)}
                onChange={(e) => { onChange(e.target.value); setOpen(true); }}
                className={className}
                placeholder={placeholder}
            />
            {open && filtered.length > 0 && (
                <div className="absolute top-full left-0 w-full mt-1.5 bg-[#0e111a]/98 border border-purple-500/50 rounded-2xl shadow-2xl z-[99999] max-h-48 overflow-y-auto p-1.5 no-scrollbar divide-y divide-white/5">
                    {filtered.map((city, idx) => (
                        <div
                            key={`${city.name}-${idx}`}
                            onMouseDown={() => { onSelectCity(city.name, city.flag); setOpen(false); }}
                            className="p-2 px-3 cursor-pointer hover:bg-purple-900/40 rounded-xl flex items-center justify-between transition-colors text-sm"
                        >
                            <span className="text-white font-bold truncate">{city.name}</span>
                            <span className="text-lg flex-shrink-0 ml-2">{city.flag}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function FontSelectPicker({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const allFonts = [
        ...FONT_OPTIONS,
        { name: "National Park", class: "font-['National_Park'] font-bold" },
        { name: "Konkhmer Sleokchher", class: "font-['Konkhmer_Sleokchher']" }
    ];
    const selectedFont = allFonts.find(f => f.class === value) || allFonts[0];
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}
                className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-left flex justify-between items-center hover:border-purple-400 transition-all shadow-sm cursor-pointer overflow-visible">
                <span className={`text-xs text-white ${selectedFont.class} font-preview-fix`}>{selectedFont.name}</span>
                <span className="text-gray-400 text-xs">▼</span>
            </button>
            {open && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[999999999]" onClick={() => setOpen(false)}>
                    <div className="bg-[#0e111a]/98 border border-purple-500/60 rounded-2xl shadow-2xl p-4 w-full max-w-md max-h-[75vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-white font-bold text-sm">Schriftart wählen</span>
                            <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white w-7 h-7 flex items-center justify-center"><i className="fas fa-times"></i></button>
                        </div>
                        <div className="flex-1 overflow-y-auto no-scrollbar space-y-1">
                            {allFonts.map((font) => (
                                <button key={font.class} onClick={() => { onChange(font.class); setOpen(false); }}
                                    className={`w-full p-2.5 cursor-pointer hover:bg-purple-900/40 transition-colors rounded-lg flex items-center justify-between text-left overflow-visible ${value === font.class ? 'bg-purple-900/50 border-l-2 border-purple-400' : ''}`}>
                                    <span className="text-[10px] text-gray-400 uppercase font-sans">{font.name}</span>
                                    <span className={`text-base text-white ${font.class} font-preview-fix`}>{font.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

const monthImgBoundsCache = new Map();

const getVisibleBounds = (src) => new Promise((resolve) => {
    if (monthImgBoundsCache.has(src)) { resolve(monthImgBoundsCache.get(src)); return; }
    const probe = new Image();
    probe.crossOrigin = 'anonymous';
    probe.onload = () => {
        try {
            const nw = probe.naturalWidth;
            const nh = probe.naturalHeight;
            const scan = Math.min(1, 600 / Math.max(nw, nh));
            const cw = Math.max(1, Math.round(nw * scan));
            const ch = Math.max(1, Math.round(nh * scan));
            const canvas = document.createElement('canvas');
            canvas.width = cw;
            canvas.height = ch;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(probe, 0, 0, cw, ch);
            const { data } = ctx.getImageData(0, 0, cw, ch);
            let minX = cw, minY = ch, maxX = -1, maxY = -1;
            for (let y = 0; y < ch; y++) {
                for (let x = 0; x < cw; x++) {
                    if (data[(y * cw + x) * 4 + 3] > 10) {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }
            let result = null;
            if (maxX >= 0) {
                const x0 = Math.floor(minX / scan);
                const y0 = Math.floor(minY / scan);
                const x1 = Math.min(nw, Math.ceil((maxX + 1) / scan));
                const y1 = Math.min(nh, Math.ceil((maxY + 1) / scan));
                result = { nw, nh, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
            }
            monthImgBoundsCache.set(src, result);
            resolve(result);
        } catch {
            monthImgBoundsCache.set(src, null);
            resolve(null);
        }
    };
    probe.onerror = () => resolve(null);
    probe.src = src;
});

function MonthNavImage({ src, alt }) {
    const [result, setResult] = useState({ src: null, bounds: null });

    useEffect(() => {
        let cancelled = false;
        getVisibleBounds(src).then(b => { if (!cancelled) setResult({ src, bounds: b }); });
        return () => { cancelled = true; };
    }, [src]);

    const bounds = result.src === src ? result.bounds : null;

    if (!bounds) {
        return <img src={src} alt={alt} className="h-14 max-w-[80px] object-contain drop-shadow-[0_2px_10px_rgba(168,85,247,0.5)] group-hover:brightness-125 transition-all" />;
    }

    const scale = Math.min(56 / bounds.nh, 80 / bounds.nw);
    const boxW = bounds.w * scale;
    const boxH = bounds.h * scale;

    return (
        <span className="flex items-center justify-center h-14 drop-shadow-[0_2px_10px_rgba(168,85,247,0.5)] group-hover:brightness-125 transition-all" style={{ width: boxW }}>
            <span className="relative block overflow-hidden" style={{ width: boxW, height: boxH }}>
                <img
                    src={src}
                    alt={alt}
                    draggable={false}
                    style={{
                        position: 'absolute',
                        maxWidth: 'none',
                        width: bounds.nw * scale,
                        height: bounds.nh * scale,
                        left: -bounds.x * scale,
                        top: -bounds.y * scale
                    }}
                />
            </span>
        </span>
    );
}

const EditDayModal = React.memo(function EditDayModal({
    initialForm,
    companyLogos,
    allKnownCompanies,
    allKnownCities,
    badgeImages,
    onSaveBadges,
    onClose,
    onSave,
    onDelete
}) {
    const [editDayForm, setEditDayForm] = useState(initialForm);
    const [showXlsxImportBox, setShowXlsxImportBox] = useState(false);
    const [xlsxImportText, setXlsxImportText] = useState('');
    const [showBadgeManager, setShowBadgeManager] = useState(false);
    const [localBadges, setLocalBadges] = useState(badgeImages);
    const [isClosing, setIsClosing] = useState(false);

    const closeWithAnimation = (callback) => {
        if (isClosing) return;
        setIsClosing(true);
        setTimeout(() => {
            callback();
        }, 260);
    };

    useEffect(() => {
        setEditDayForm(initialForm);
        setShowXlsxImportBox(false);
        setXlsxImportText('');
    }, [initialForm]);

    useEffect(() => {
        setLocalBadges(badgeImages);
    }, [badgeImages]);

    const handleApplyXlsxImport = () => {
        if (!xlsxImportText.trim()) return;
        const parsed = parseRouteText(xlsxImportText, allKnownCompanies);
        if (parsed) {
            setEditDayForm(prev => ({
                ...prev,
                isFrei: false,
                startFlag: parsed.startFlag || prev.startFlag,
                startCity: parsed.startCity || prev.startCity,
                destFlag: parsed.destFlag || prev.destFlag,
                destCity: parsed.destCity || prev.destCity,
                durationHours: parsed.durationHours || prev.durationHours,
                durationMins: parsed.durationMins || prev.durationMins,
                cargo: parsed.cargo || prev.cargo,
                startComp: parsed.startComp || prev.startComp,
                destComp: parsed.destComp || prev.destComp
            }));
            setShowXlsxImportBox(false);
            setXlsxImportText('');
        }
    };

    const isDbl = !!editDayForm.isDoubleRoute;
    const inputBase = "w-full px-3 text-white bg-white/10 border border-white/20 rounded-xl outline-none transition-all placeholder:text-gray-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] focus:border-purple-300 focus:bg-white/15 focus:shadow-[0_0_14px_rgba(168,85,247,0.35),inset_0_1px_1px_rgba(255,255,255,0.2)]";
    const numCls = "w-14 h-11 text-center text-white font-black text-sm bg-white/10 border border-white/20 rounded-xl outline-none transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] focus:border-purple-300 focus:bg-white/15 focus:shadow-[0_0_14px_rgba(168,85,247,0.35),inset_0_1px_1px_rgba(255,255,255,0.2)]";
    const smallLabel = "block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1";
    const setField = (patch) => setEditDayForm(prev => ({ ...prev, ...patch }));

    const renderRouteCard = (s, nr) => {
        const startField = (
            <div className="flex gap-2 items-center justify-center">
                <CityAutocompleteInput
                    value={editDayForm[`startCity${s}`]}
                    onChange={val => setField({ [`startCity${s}`]: val })}
                    onSelectCity={(name, flag) => setField({ [`startCity${s}`]: name, [`startFlag${s}`]: flag })}
                    allCities={allKnownCities}
                    className={`${inputBase} h-11 text-sm font-bold text-center`}
                    placeholder={nr === 1 ? 'Startort' : 'Startort (Route 2)'}
                />
                <FlagInputPicker flagValue={editDayForm[`startFlag${s}`]} onSelectFlag={f => setField({ [`startFlag${s}`]: f })} />
            </div>
        );
        const destField = (
            <div className="flex gap-2 items-center justify-center">
                <CityAutocompleteInput
                    value={editDayForm[`destCity${s}`]}
                    onChange={val => setField({ [`destCity${s}`]: val })}
                    onSelectCity={(name, flag) => setField({ [`destCity${s}`]: name, [`destFlag${s}`]: flag })}
                    allCities={allKnownCities}
                    className={`${inputBase} h-11 text-sm font-bold text-center`}
                    placeholder={nr === 1 ? 'Zielort' : 'Zielort (Route 2)'}
                />
                <FlagInputPicker flagValue={editDayForm[`destFlag${s}`]} onSelectFlag={f => setField({ [`destFlag${s}`]: f })} placeholder="🇫🇷" />
            </div>
        );
        const durationField = (
            <div className="flex items-center justify-center gap-1.5 font-spartan">
                <input type="number" min="0" value={editDayForm[`durationHours${s}`]} onChange={e => setField({ [`durationHours${s}`]: e.target.value })} className={numCls} placeholder="Std" />
                <span className="font-bold text-gray-400">:</span>
                <input type="number" min="0" value={editDayForm[`durationMins${s}`]} onChange={e => setField({ [`durationMins${s}`]: e.target.value })} className={numCls} placeholder="Min" />
            </div>
        );
        const cargoField = (
            <input type="text" value={editDayForm[`cargo${s}`]} onChange={e => setField({ [`cargo${s}`]: e.target.value })} className={`${inputBase} h-11 text-sm font-semibold text-center`} placeholder={nr === 1 ? 'Fracht' : 'Fracht (Route 2)'} />
        );
        const fromComp = <CompanyAutocompleteInput value={editDayForm[`startComp${s}`]} onChange={v => setField({ [`startComp${s}`]: v })} placeholder="Von Firma" companyLogos={companyLogos} allCompanies={allKnownCompanies} />;
        const toComp = <CompanyAutocompleteInput value={editDayForm[`destComp${s}`]} onChange={v => setField({ [`destComp${s}`]: v })} placeholder="Nach Firma" companyLogos={companyLogos} allCompanies={allKnownCompanies} />;

        return (
            <div className={`rounded-2xl p-3.5 sm:p-4 space-y-3 border ${nr === 2 ? 'bg-purple-500/10 border-purple-300/40 shadow-[0_0_20px_rgba(168,85,247,0.18),inset_0_1px_0_rgba(255,255,255,0.18)]' : 'bg-white/[0.07] border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'}`}>
                <div className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-purple-600 text-white text-[11px] font-black flex items-center justify-center shadow">{nr}</span>
                    <span className="text-xs font-black text-white uppercase tracking-wider">{nr === 1 ? 'Erste Route' : 'Zweite Route'}</span>
                    <span className="text-[11px] text-purple-300 font-semibold">{nr === 1 ? 'Haupttour' : '⚡ Route 2'}</span>
                </div>
                {isDbl ? (
                    <>
                        {startField}
                        {destField}
                        <div className="grid grid-cols-[auto_1fr] gap-2 items-center">{durationField}{cargoField}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{fromComp}{toComp}</div>
                    </>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">{startField}{destField}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_1fr_1fr] gap-2 items-center">{durationField}{cargoField}{fromComp}{toComp}</div>
                    </>
                )}
            </div>
        );
    };

    return (
        <div className={`fixed inset-0 flex items-center justify-center p-3 sm:p-4 z-[999999] ${isClosing ? 'pointer-events-none' : ''}`}>
            <div
                className="absolute inset-0 bg-black/55"
                style={{
                    animation: isClosing
                        ? 'editModalFadeOut 0.26s ease-in forwards'
                        : 'editModalFadeIn 0.38s ease-out both'
                }}
            ></div>
            <style>{`
                .edit-day-popup { max-height: none; }
                .edit-day-body { overflow: visible; }
                @media (max-height: 820px) {
                    .edit-day-popup { max-height: 96vh; }
                    .edit-day-body { overflow-y: auto; min-height: 0; }
                }
            `}</style>
            <div
                className="edit-day-popup relative isolate w-full max-w-4xl flex flex-col rounded-[22px] text-gray-100"
                style={{
                    animation: isClosing
                        ? 'editModalPopOut 0.26s cubic-bezier(0.4, 0, 1, 1) forwards'
                        : 'editModalPopIn 0.48s cubic-bezier(0.16, 1, 0.3, 1) both',
                    willChange: 'transform, opacity'
                }}
            >
                <div
                    className="absolute inset-0 -z-10 rounded-[22px] pointer-events-none"
                    style={{
                        background: 'linear-gradient(145deg, rgba(24, 26, 38, 0.97) 0%, rgba(14, 16, 26, 0.98) 100%)',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.15)'
                    }}
                ></div>
                <div className="absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"></div>

                <div className="flex items-center justify-between px-5 sm:px-6 py-3 border-b border-white/10 bg-white/[0.02] rounded-t-[22px]">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-400/30 flex items-center justify-center text-lg">📅</div>
                        <h3 className="text-lg font-black font-['Outfit'] text-white tracking-wide">Tag bearbeiten</h3>
                    </div>
                    <button type="button" onClick={() => closeWithAnimation(onClose)} className="w-8 h-8 rounded-full text-gray-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"><i className="fas fa-times"></i></button>
                </div>

                <div className="edit-day-body no-scrollbar flex-1 px-5 sm:px-6 py-4 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="grid grid-cols-2 gap-1 p-1 bg-black/40 rounded-full border border-white/10 w-full sm:w-[230px]">
                            <button type="button" onClick={() => setField({ isFrei: false })} className={`py-1.5 px-4 rounded-full font-black text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${!editDayForm.isFrei ? 'btn-pop-purple shadow' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><span>🚛</span> Fahrt</button>
                            <button type="button" onClick={() => setField({ isFrei: true, freiType: editDayForm.freiType || 'FREI' })} className={`py-1.5 px-4 rounded-full font-black text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${editDayForm.isFrei ? 'btn-pop-purple shadow' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><span>⏸️</span> Frei</button>
                        </div>
                        {editDayForm.isFrei && (
                            <div className="grid grid-cols-2 gap-1 p-1 bg-purple-950/40 rounded-full border border-purple-500/30 w-full sm:w-auto">
                                <button type="button" onClick={() => setField({ freiType: 'FREI' })} className={`py-1.5 px-4 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${editDayForm.freiType === 'FREI' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}><span>🏖️</span> Normal Frei</button>
                                <button type="button" onClick={() => setField({ freiType: 'X' })} className={`py-1.5 px-4 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${editDayForm.freiType === 'X' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}><span>🌴</span> Urlaub (15 min.)</button>
                            </div>
                        )}
                        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                            <button type="button" onClick={() => setShowXlsxImportBox(!showXlsxImportBox)} className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${showXlsxImportBox ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-white/5 text-gray-300 border-white/10 hover:border-emerald-400'}`}>📋 Import</button>
                            {!editDayForm.isFrei && (
                                <>
                                    <button type="button" onClick={() => setField({ isDoubleRoute: !editDayForm.isDoubleRoute })} className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${editDayForm.isDoubleRoute ? 'bg-purple-600 text-white border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.5)]' : 'bg-white/5 text-gray-300 border-white/10 hover:border-purple-400'}`}>⚡ 2 Routen</button>
                                    <button type="button" onClick={() => setField({ isConvoy: !editDayForm.isConvoy })} className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${editDayForm.isConvoy ? 'bg-pink-600 text-white border-pink-400 shadow-[0_0_12px_rgba(244,114,182,0.5)]' : 'bg-white/5 text-gray-300 border-white/10 hover:border-pink-400'}`}>🚛 Convoy</button>
                                </>
                            )}
                        </div>
                    </div>

                    {showXlsxImportBox && (
                        <div className="rounded-2xl p-3 flex gap-2 items-stretch bg-emerald-950/20 border border-emerald-500/40">
                            <textarea rows="2" value={xlsxImportText} onChange={(e) => setXlsxImportText(e.target.value)} placeholder="Route hier einfügen..." className="flex-1 p-2.5 text-xs font-mono text-white bg-black/40 border border-white/10 rounded-xl outline-none focus:border-emerald-400 resize-none" />
                            <div className="flex flex-col gap-1.5 justify-center">
                                <button type="button" onClick={handleApplyXlsxImport} className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow cursor-pointer">⚡ Einlesen</button>
                                <button type="button" onClick={() => setShowXlsxImportBox(false)} className="px-4 py-1.5 bg-white/10 hover:bg-white/15 text-gray-300 rounded-xl text-xs font-bold cursor-pointer transition-all">Abbrechen</button>
                            </div>
                        </div>
                    )}

                    {editDayForm.isConvoy && (
                        <div className="rounded-2xl p-3 space-y-2 bg-pink-950/30 border border-pink-500/30">
                            <div className="text-pink-300 font-black uppercase text-[11px] tracking-wider">🚛 TruckersMP Convoy Event</div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                <input type="text" value={editDayForm.convoyUrl} onChange={e => setField({ convoyUrl: e.target.value })} className={`${inputBase} h-10 text-xs`} placeholder="Convoy Link" />
                                <input type="text" value={editDayForm.convoyRouteImg} onChange={e => setField({ convoyRouteImg: e.target.value })} className={`${inputBase} h-10 text-xs`} placeholder="Routenkarte URL" />
                                <input type="text" value={editDayForm.convoyServer} onChange={e => setField({ convoyServer: e.target.value })} className={`${inputBase} h-10 text-xs`} placeholder="Server" />
                                <input type="text" value={editDayForm.convoyDeparture} onChange={e => setField({ convoyDeparture: e.target.value })} className={`${inputBase} h-10 text-xs`} placeholder="Abfahrt (Uhrzeit)" />
                            </div>
                        </div>
                    )}

                    <div className={`grid gap-3 transition-all ${isDbl ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'} ${editDayForm.isFrei ? 'opacity-30 pointer-events-none' : ''}`}>
                        {renderRouteCard('', 1)}
                        {isDbl && renderRouteCard('2', 2)}
                    </div>

                    <div className="rounded-2xl p-3 sm:p-4 bg-white/[0.07] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] space-y-3">
                        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
                            <div className="flex-1 min-w-[130px]">
                                <label className={smallLabel}>Schriftart</label>
                                <FontSelectPicker value={editDayForm.customFont} onChange={val => setField({ customFont: val })} />
                            </div>
                            <div className="flex-1 min-w-[150px]">
                                <label className={smallLabel}>Schriftfarbe</label>
                                <div className="grid grid-cols-3 gap-1.5">
                                    <button type="button" onClick={() => setField({ customFontColor: 'auto' })} className={`text-xs py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${editDayForm.customFontColor === 'auto' ? 'bg-purple-600 text-white border-purple-400' : 'bg-white/5 text-gray-300 border-white/10 hover:border-white/30'}`}>Auto</button>
                                    <button type="button" onClick={() => setField({ customFontColor: 'black' })} className={`text-xs py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${editDayForm.customFontColor === 'black' ? 'bg-black text-white border-white/60' : 'bg-white/5 text-gray-300 border-white/10 hover:border-white/30'}`}>Schwarz</button>
                                    <button type="button" onClick={() => setField({ customFontColor: 'white' })} className={`text-xs py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${editDayForm.customFontColor === 'white' ? 'bg-white text-black border-white' : 'bg-white/5 text-gray-300 border-white/10 hover:border-white/30'}`}>Weiß</button>
                                </div>
                            </div>
                            <div className="flex-1 min-w-[130px]">
                                <label className={smallLabel}>📝 Notiz</label>
                                <input type="text" maxLength={60} value={editDayForm.dayNote || ''} onChange={e => setField({ dayNote: e.target.value })} className={`${inputBase} h-8 text-xs`} placeholder="oben links auf Kachel" />
                            </div>
                            <div className="flex-1 min-w-[130px]">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">Badge (Tag)</label>
                                    <button type="button" onClick={() => setShowBadgeManager(!showBadgeManager)} className="text-[10px] text-purple-300 hover:text-white underline font-semibold cursor-pointer">ändern</button>
                                </div>
                                <div className="flex gap-2 items-center">
                                    <button type="button" onClick={() => setField({ dayHeaderImage: editDayForm.dayHeaderImage === localBadges.badge1 ? '' : localBadges.badge1 })}
                                        className={`flex-1 h-8 p-1 rounded-lg border transition-all flex items-center justify-center bg-black/40 cursor-pointer ${editDayForm.dayHeaderImage === localBadges.badge1 ? 'border-purple-400 ring-2 ring-purple-500/60 bg-purple-900/30' : 'border-white/10 opacity-70 hover:opacity-100'}`}>
                                        <img src={resolveMediaUrl(localBadges.badge1)} alt="Badge 1" className="h-5 object-contain drop-shadow" />
                                    </button>
                                    <button type="button" onClick={() => setField({ dayHeaderImage: editDayForm.dayHeaderImage === localBadges.badge2 ? '' : localBadges.badge2 })}
                                        className={`flex-1 h-8 p-1 rounded-lg border transition-all flex items-center justify-center bg-black/40 cursor-pointer ${editDayForm.dayHeaderImage === localBadges.badge2 ? 'border-purple-400 ring-2 ring-purple-500/60 bg-purple-900/30' : 'border-white/10 opacity-70 hover:opacity-100'}`}>
                                        <img src={resolveMediaUrl(localBadges.badge2)} alt="Badge 2" className="h-5 object-contain drop-shadow" />
                                    </button>
                                </div>
                            </div>
                            {isDbl && (
                                <div className="flex-1 min-w-[150px]">
                                    <label className={smallLabel}>Route-Badges (P = Poki, T = Tabi)</label>
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 flex items-center gap-1">
                                            <span className="text-[10px] text-gray-400 font-bold mr-0.5">R1</span>
                                            <button type="button" onClick={() => setField({ route1Badge: editDayForm.route1Badge === 'P' ? '' : 'P' })} className={`flex-1 text-xs py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${editDayForm.route1Badge === 'P' ? 'bg-indigo-700 text-white border-indigo-400' : 'bg-white/5 text-gray-300 border-white/10'}`}>P</button>
                                            <button type="button" onClick={() => setField({ route1Badge: editDayForm.route1Badge === 'T' ? '' : 'T' })} className={`flex-1 text-xs py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${editDayForm.route1Badge === 'T' ? 'bg-purple-700 text-white border-purple-400' : 'bg-white/5 text-gray-300 border-white/10'}`}>T</button>
                                        </div>
                                        <div className="flex-1 flex items-center gap-1">
                                            <span className="text-[10px] text-gray-400 font-bold mr-0.5">R2</span>
                                            <button type="button" onClick={() => setField({ route2Badge: editDayForm.route2Badge === 'P' ? '' : 'P' })} className={`flex-1 text-xs py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${editDayForm.route2Badge === 'P' ? 'bg-indigo-700 text-white border-indigo-400' : 'bg-white/5 text-gray-300 border-white/10'}`}>P</button>
                                            <button type="button" onClick={() => setField({ route2Badge: editDayForm.route2Badge === 'T' ? '' : 'T' })} className={`flex-1 text-xs py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${editDayForm.route2Badge === 'T' ? 'bg-purple-700 text-white border-purple-400' : 'bg-white/5 text-gray-300 border-white/10'}`}>T</button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        {showBadgeManager && (
                            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-end p-3 bg-black/60 rounded-xl border border-purple-500/50">
                                <div><label className={smallLabel}>Badge 1</label><input type="text" value={localBadges.badge1} onChange={e => setLocalBadges({ ...localBadges, badge1: e.target.value })} className={`${inputBase} h-9 text-xs`} /></div>
                                <div><label className={smallLabel}>Badge 2</label><input type="text" value={localBadges.badge2} onChange={e => setLocalBadges({ ...localBadges, badge2: e.target.value })} className={`${inputBase} h-9 text-xs`} /></div>
                                <button type="button" onClick={() => { onSaveBadges(localBadges); setShowBadgeManager(false); }} className="h-9 px-5 btn-pop-purple text-xs font-bold cursor-pointer">Fertig</button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3 border-t border-white/10 bg-black/30 rounded-b-[22px]">
                    <button type="button" onClick={() => closeWithAnimation(onDelete)} className="btn-pop-ghost text-sm px-4 py-1.5 font-bold text-rose-400 hover:text-rose-300 border-rose-500/30 hover:border-rose-400 flex items-center gap-1.5 cursor-pointer" title="Setzt diesen Tag komplett zurück (falls er hängt)">
                        <i className="fas fa-trash"></i> Tag löschen
                    </button>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => closeWithAnimation(onClose)} className="btn-pop-ghost text-sm px-5 py-1.5 font-bold cursor-pointer">Abbrechen</button>
                        <button type="button" onClick={() => closeWithAnimation(() => onSave(editDayForm))} className="btn-pop-purple text-sm px-6 py-1.5 font-bold cursor-pointer">Speichern</button>
                    </div>
                </div>
            </div>
        </div>
    );
});

export default function App() {
    useEffect(() => { document.title = "Fahrplan Grumpany"; }, []);

    useEffect(() => {
        const storedVersion = localStorage.getItem("grumpany_app_version");
        if (storedVersion !== APP_VERSION) {
            localStorage.setItem("grumpany_app_version", APP_VERSION);
            if (storedVersion !== null) {
                window.location.reload(true);
            }
        }
    }, []);

    const [currentUser, setCurrentUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [authError, setAuthError] = useState(null);
    const [dbRef, setDbRef] = useState(null);

    const [activeYear, setActiveYear] = useState(null);
    const [store, setStore] = useState({});
    const [yearList, setYearList] = useState([]);
    const [companyLogos, setCompanyLogos] = useState({});
    const [customCompanies, setCustomCompanies] = useState([]);
    const [deletedCompanies, setDeletedCompanies] = useState([]);
    const [newCompanyNameInput, setNewCompanyNameInput] = useState('');
    const [renamingCompany, setRenamingCompany] = useState(null);
    const [renameCompanyInput, setRenameCompanyInput] = useState('');
    const [stickersByYear, setStickersByYear] = useState({});
    const [yearImages, setYearImages] = useState({});
    
    const [recentlySaved, setRecentlySaved] = useState(null);
    const [customGalleryImages, setCustomGalleryImages] = useState([]);

    const [showCompanyManager, setShowCompanyManager] = useState(false);
    const isAdminJohn = (currentUser?.email || '').toLowerCase().trim() === 'johnlp1350@gmail.com';
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historyOnlyTabi, setHistoryOnlyTabi] = useState(false);
    const [tabiPresence, setTabiPresence] = useState(null);
    const [activityLog, setActivityLog] = useState([]);

    useEffect(() => {
        if (!dbRef || !currentUser) return;
        const email = (currentUser.email || '').toLowerCase().trim();
        const userKey = email.split('@')[0].replace(/[.#$[\]]/g, '_');
        const presRef = dbRef.ref(`fahrplanData/activityPresence/${userKey}`);
        const interval = setInterval(() => {
            presRef.update({ isOnline: true, lastSeen: Date.now() }).catch(() => {});
        }, 30000);
        return () => clearInterval(interval);
    }, [dbRef, currentUser]);
    const [showCityManager, setShowCityManager] = useState(false);
    const [citySearch, setCitySearch] = useState('');
    const [customCities, setCustomCities] = useState({});
    const [deletedCities, setDeletedCities] = useState([]);
    const [newCityNameInput, setNewCityNameInput] = useState('');
    const [newCityFlagInput, setNewCityFlagInput] = useState('🇩🇪');
    const [renamingCity, setRenamingCity] = useState(null);
    const [renameCityInput, setRenameCityInput] = useState('');
    const [renameCityFlag, setRenameCityFlag] = useState('🇩🇪');

    

useEffect(() => {
        let lastHasOpenPopup = null;
        let rafId = null;

        const updateBodyScrollLock = () => {
            rafId = null;
            const hasOpenPopup = Boolean(
                document.querySelector('.fixed.inset-0[class*="z-"]')
            );
            if (hasOpenPopup === lastHasOpenPopup) return;
            lastHasOpenPopup = hasOpenPopup;
            document.documentElement.style.scrollbarGutter = hasOpenPopup ? 'stable' : '';
            document.body.style.overflow = hasOpenPopup ? 'hidden' : '';
            document.documentElement.style.overflow = hasOpenPopup ? 'hidden' : '';
        };

        const scheduleUpdate = () => {
            if (rafId !== null) return;
            rafId = requestAnimationFrame(updateBodyScrollLock);
        };

        updateBodyScrollLock();
        const observer = new MutationObserver(scheduleUpdate);
        observer.observe(document.body, { childList: true, subtree: true });

        return () => {
            observer.disconnect();
            if (rafId !== null) cancelAnimationFrame(rafId);
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
        };
    }, []);
    const [companySearch, setCompanySearch] = useState('');
    const [editingCompanyLogo, setEditingCompanyLogo] = useState(null);
    const [previewDayData, setPreviewDayData] = useState(null);

    const [badgeImages, setBadgeImages] = useState({
        badge1: localStorage.getItem("grumpany_badge1") || "/Bilder/badge_t_white.png",
        badge2: localStorage.getItem("grumpany_badge2") || "/Bilder/badge_p_white.png"
    });
    const [showBadgeManager, setShowBadgeManager] = useState(false);

    const [ingameVacations, setIngameVacations] = useState([]);
    const [showVacationModal, setShowVacationModal] = useState(false);
    const [vacationForm, setVacationForm] = useState({ title: '', start: '', end: '' });

    const [seasonalVacations, setSeasonalVacations] = useState({});
    const [seasonalBgImages, setSeasonalBgImages] = useState({});
    const [editingSeasonData, setEditingSeasonData] = useState(null);

    const [showInfoBoard, setShowInfoBoard] = useState(false);
    const [infoBoardBlocks, setInfoBoardBlocks] = useState([]);

    const [showGalleryModal, setShowGalleryModal] = useState(false);
    const [gallerySearch, setGallerySearch] = useState('');
    const [galleryTarget, setGalleryTarget] = useState(null);

    const [showCompanyGallery, setShowCompanyGallery] = useState(false);
    const [showRadio, setShowRadio] = useState(false);
    const [isRadioPlaying, setIsRadioPlaying] = useState(false);
    const radioRef = useRef(null);
    
    // Radio Manager States (aus Firebase geladen)
    const [radioStations, setRadioStations] = useState(DEFAULT_RADIO_STATIONS);
    const [currentStationId, setCurrentStationId] = useState(() => {
        return localStorage.getItem("grumpany_radio_current") || 'bollerwagen';
    });

    // Aktuellen Sender IMMER in localStorage persistieren
    useEffect(() => {
        try {
            localStorage.setItem("grumpany_radio_current", currentStationId);
        } catch (e) {
            console.error("Aktueller Sender konnte nicht gespeichert werden:", e);
        }
    }, [currentStationId]);
    const [showAddStation, setShowAddStation] = useState(false);
    const [newStationName, setNewStationName] = useState('');
    const [newStationUrl, setNewStationUrl] = useState('');
    const [editingStationId, setEditingStationId] = useState(null);
    const [editStationName, setEditStationName] = useState('');
    const [editStationUrl, setEditStationUrl] = useState('');
    const [radioVolume, setRadioVolume] = useState(() => {
        const saved = localStorage.getItem("grumpany_radio_volume");
        return saved !== null ? parseFloat(saved) : 0.7;
    });
    const [showStationPicker, setShowStationPicker] = useState(false);
    const [stationSearch, setStationSearch] = useState('');
    const [companyGallerySearch, setCompanyGallerySearch] = useState('');

        // Radio: Lautstärke persistieren + auf audio-Element anwenden
    // Slider-Wert 0..1 wird auf echte Lautstärke 0..0.25 gemappt (deutlich leiser)
    const RADIO_MAX_VOLUME = 0.35;
    const effectiveVolume = radioVolume * RADIO_MAX_VOLUME;

    useEffect(() => {
        localStorage.setItem("grumpany_radio_volume", String(radioVolume));
        if (radioRef.current) radioRef.current.volume = effectiveVolume;
    }, [radioVolume, currentStationId]);

    useEffect(() => {
        const el = radioRef.current;
        if (!el) return;
        el.volume = effectiveVolume;
        const applyVol = () => { el.volume = effectiveVolume; };
        el.addEventListener('loadedmetadata', applyVol);
        el.addEventListener('play', applyVol);
        return () => {
            el.removeEventListener('loadedmetadata', applyVol);
            el.removeEventListener('play', applyVol);
        };
    }, [radioVolume, currentStationId]);

    const [showJanuarOvertimeModal, setShowJanuarOvertimeModal] = useState(false);
    const [januarOvertimeInput, setJanuarOvertimeInput] = useState("00:00:00");

    const [selectedMonthIdxForImage, setSelectedMonthIdxForImage] = useState(null);
    const [selectedCopyYear, setSelectedCopyYear] = useState(2026);
    const [applyToAllYears, setApplyToAllYears] = useState(false);

    const [undoStack, setUndoStack] = useState([]);
    const [redoStack, setRedoStack] = useState([]);

    const [viewMode, setViewMode] = useState('fahrplan');
    const [isDecoMode, setIsDecoMode] = useState(false);
    const [snapToLine, setSnapToLine] = useState(false);
    const [activeModal, setActiveModal] = useState(null);

    const [convoyDetailsData, setConvoyDetailsData] = useState(null);
    const [selectedStickerId, setSelectedStickerId] = useState(null);
    const [isMergeMode, setIsMergeMode] = useState(false);
    const [mergeIds, setMergeIds] = useState([]);
    const [cropTargetId, setCropTargetId] = useState(null);

    const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
    const [multiSelectType, setMultiSelectType] = useState('FREI');
    const [multiSelectedDates, setMultiSelectedDates] = useState([]);

    // Neue States für Umbenennen, Massen-Import und Lösch-Bestätigung
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: null });
    const [renameGalleryTarget, setRenameGalleryTarget] = useState(null);
    const [renameGalleryInput, setRenameGalleryInput] = useState('');
    const [showBulkImportModal, setShowBulkImportModal] = useState(false);
    const [bulkImportText, setBulkImportText] = useState('');

    const [editTarget, setEditTarget] = useState({ mIdx: null, wIdx: null, dIdx: null });
    const [editDayForm, setEditDayForm] = useState({
        isFrei: false, freiType: 'FREI', emoji: '', dayHeaderImage: '',
        startCity: '', startFlag: '', destCity: '', destFlag: '',
        durationHours: '', durationMins: '', cargo: '', startComp: '', destComp: '', customFont: '',
        customFontColor: 'auto', route1Badge: '', route2Badge: '', dayNote: '',
        isConvoy: false, convoyUrl: '', convoyRouteImg: '', convoyServer: '', convoyMeetup: '', convoyDeparture: '',
        isDoubleRoute: false,
        startCity2: '', startFlag2: '', destCity2: '', destFlag2: '',
        durationHours2: '', durationMins2: '', cargo2: '', startComp2: '', destComp2: ''
    });

    const [showXlsxImportBox, setShowXlsxImportBox] = useState(false);
    const [xlsxImportText, setXlsxImportText] = useState('');

    const [bannerTarget, setBannerTarget] = useState({ mIdx: null, wIdx: null, bannerId: null });
    const [bannerForm, setBannerForm] = useState({ text: '', pos: 'top', startDayIdx: 0, endDayIdx: 6, color: '#4c1d95', fontClass: "font-['Outfit']", isBold: true, textColor: '#ffffff' });

    const loadedYearRef = useRef(null);

    // FIREBASE INIT
    useEffect(() => {
        const safetyTimeout = setTimeout(() => setAuthLoading((c) => c ? false : false), 5000);

        const startFirebaseApp = () => {
            try {
                if (!window.firebase) { clearTimeout(safetyTimeout); setAuthLoading(false); return; }
                const app = window.firebase.apps.length === 0 ? window.firebase.initializeApp(FIREBASE_CONFIG) : window.firebase.app();
                const database = window.firebase.database(app);
                setDbRef(database);

                if (!window.firebase.auth) {
                    const authScript = document.createElement('script');
                    authScript.src = "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js";
                    authScript.onload = () => startFirebaseApp();
                    authScript.onerror = () => { clearTimeout(safetyTimeout); setAuthError("Konnte Firebase Auth nicht laden."); setAuthLoading(false); };
                    document.head.appendChild(authScript);
                    return;
                }

                window.firebase.auth().onAuthStateChanged((user) => {
                    clearTimeout(safetyTimeout);
                    if (user) {
                        const email = (user.email || '').toLowerCase().trim();
                        if (ALLOWED_EMAILS.includes(email)) {
                            setCurrentUser(user);
                            setAuthError(null);
                            const userKey = email.split('@')[0].replace(/[.#$[\]]/g, '_');
                            const presRef = database.ref(`fahrplanData/activityPresence/${userKey}`);
                            presRef.set({ email, isOnline: true, lastSeen: Date.now() }).catch(() => {});
                            presRef.onDisconnect().update({ isOnline: false, lastSeen: Date.now() }).catch(() => {});
                        } else {
                            setAuthError(`Zugriff verweigert! Die E-Mail "${user.email}" ist nicht autorisiert.`);
                            window.firebase.auth().signOut();
                            setCurrentUser(null);
                        }
                    } else {
                        setCurrentUser(null);
                    }
                    setAuthLoading(false);
                });

                const yearListRef = database.ref("fahrplanData/yearList");
                yearListRef.once("value").then((snap) => {
                    const val = snap.val();
                    if (Array.isArray(val) && val.length > 0) {
                        setYearList(val);
                    } else {
                        return database.ref("fahrplanData/store").once("value").then((storeSnap) => {
                            const rawStore = storeSnap.val() || {};
                            const foundYears = Object.keys(rawStore)
                                .map(k => parseInt(k, 10))
                                .filter(k => !isNaN(k) && k > 1900 && k < 3000)
                                .sort((a, b) => a - b);
                            const defaultYears = [2023, 2024, 2025, 2026];
                            const finalYears = Array.from(new Set([...foundYears, ...defaultYears])).sort((a,b)=>a-b);
                            finalYears.forEach(y => {
                                const yearData = rawStore[y];
                                const hasMonths = Array.isArray(yearData) && yearData.length === 12;
                                if (!hasMonths) database.ref(`fahrplanData/store/${y}`).set(generateCalendarYear(y));
                            });
                            return database.ref("fahrplanData/yearList").set(finalYears).then(() => setYearList(finalYears));
                        });
                    }
                }).catch(err => {
                    console.error("Fehler beim Jahr-Laden:", err);
                    setYearList([2023, 2024, 2025, 2026]);
                });

                database.ref("fahrplanData/customGallery").on("value", (snap) => {
                    setCustomGalleryImages(snap.val() || []);
                });
                database.ref("fahrplanData/lastSavedDate").on("value", (snap) => {
                    const val = snap.val();
                    if (val) {
                        setRecentlySaved(val);
                        setTimeout(() => setRecentlySaved(null), 1500);
                    }
                });

                database.ref("fahrplanData/companyLogos").on("value", (snap) => setCompanyLogos(snap.val() || {}));
                database.ref("fahrplanData/customCompanies").on("value", (snap) => setCustomCompanies(snap.val() || []));
                database.ref("fahrplanData/deletedCompanies").on("value", (snap) => setDeletedCompanies(snap.val() || []));
                database.ref("fahrplanData/stickersByYear").on("value", (snap) => setStickersByYear(snap.val() || {}));
                database.ref("fahrplanData/badgeImages").on("value", (snap) => { if (snap.val()) setBadgeImages(snap.val()); });
                database.ref("fahrplanData/ingameVacations").on("value", (snap) => setIngameVacations(snap.val() || []));
                database.ref("fahrplanData/yearImages").on("value", (snap) => setYearImages(snap.val() || {}));
                database.ref("fahrplanData/seasonalVacations").on("value", (snap) => setSeasonalVacations(snap.val() || {}));
                database.ref("fahrplanData/seasonalBgImages").on("value", (snap) => setSeasonalBgImages(snap.val() || {}));
                database.ref("fahrplanData/infoBoardBlocks").on("value", (snap) => setInfoBoardBlocks(snap.val() || {}));
                database.ref("fahrplanData/activityPresence/stahmeln05").on("value", (snap) => {
                    setTabiPresence(snap.val() || null);
                });
                database.ref("fahrplanData/activityLog").limitToLast(80).on("value", (snap) => {
                    const val = snap.val() || {};
                    const list = Object.entries(val)
                        .map(([id, item]) => ({ id, ...item }))
                        .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
                    setActivityLog(list);
                });
                database.ref("fahrplanData/customCities").on("value", (snap) => setCustomCities(snap.val() || {}));
                database.ref("fahrplanData/deletedCities").on("value", (snap) => setDeletedCities(snap.val() || []));
                database.ref("fahrplanData/radioStations").on("value", (snap) => {
                    const val = snap.val();
                    if (Array.isArray(val) && val.length > 0) {
                        const defaultById = new Map(DEFAULT_RADIO_STATIONS.map(d => [d.id, d]));
                        let changed = false;
                        const updatedVal = val.map(s => {
                            const def = defaultById.get(s.id);
                            if (def && s.url !== def.url) {
                                changed = true;
                                return { ...s, url: def.url };
                            }
                            return s;
                        });
                        const existingIds = new Set(updatedVal.map(s => s.id));
                        const missingDefaults = DEFAULT_RADIO_STATIONS.filter(d => !existingIds.has(d.id));
                        if (missingDefaults.length > 0 && updatedVal.length === 1 && updatedVal[0].id === 'bollerwagen') {
                            const merged = [...updatedVal, ...missingDefaults];
                            setRadioStations(merged);
                            database.ref("fahrplanData/radioStations").set(merged).catch(err => console.error(err));
                        } else {
                            setRadioStations(updatedVal);
                            if (changed) database.ref("fahrplanData/radioStations").set(updatedVal).catch(err => console.error(err));
                        }
                    } else {
                        setRadioStations(DEFAULT_RADIO_STATIONS);
                        database.ref("fahrplanData/radioStations").set(DEFAULT_RADIO_STATIONS).catch(err => console.error(err));
                    }
                });

            } catch(e) {
                console.error("Firebase Init Fehler:", e);
                clearTimeout(safetyTimeout);
                setAuthLoading(false);
            }
        };

        startFirebaseApp();
        return () => clearTimeout(safetyTimeout);
    }, []);

    // 🔄 Einmalige Badge-Umstellung (neue Badges mit weisser Schrift): ersetzt die alten Badges in allen Tagen
    useEffect(() => {
        if (!dbRef || !currentUser) return;
        const NEW_T = "/Bilder/badge_t_white.png";
        const NEW_P = "/Bilder/badge_p_white.png";
        dbRef.ref("fahrplanData/badgeMigration").once("value").then((flagSnap) => {
            if (flagSnap.val() === "white-v1") return null;
            return dbRef.ref("fahrplanData/badgeImages").once("value").then((bSnap) => {
                const cur = bSnap.val() || {};
                const map = {};
                [cur.badge1, "/Bilder/badge1.png"].forEach(v => { if (v) map[v] = NEW_T; });
                [cur.badge2, "/Bilder/badge2.png"].forEach(v => { if (v) map[v] = NEW_P; });
                return Promise.all([
                    dbRef.ref("fahrplanData/store").once("value"),
                    dbRef.ref("fahrplanData/dayOverrides").once("value")
                ]).then(([storeSnap, ovSnap]) => {
                    const updates = {};
                    const walk = (node, path) => {
                        if (!node || typeof node !== 'object') return;
                        Object.keys(node).forEach(k => {
                            const v = node[k];
                            if (k === 'dayHeaderImage' && typeof v === 'string' && map[v]) updates[`${path}/${k}`] = map[v];
                            else if (v && typeof v === 'object') walk(v, `${path}/${k}`);
                        });
                    };
                    walk(storeSnap.val(), "store");
                    walk(ovSnap.val(), "dayOverrides");
                    updates["badgeImages"] = { badge1: NEW_T, badge2: NEW_P };
                    updates["badgeMigration"] = "white-v1";
                    return dbRef.ref("fahrplanData").update(updates);
                });
            });
        }).then(() => {
            try { localStorage.removeItem("grumpany_badge1"); localStorage.removeItem("grumpany_badge2"); } catch (e) {}
        }).catch(err => console.error("Badge-Migration Fehler:", err));
    }, [dbRef, currentUser]);

    // 🔄 Auto-Migration für Mjoelnir
    useEffect(() => {
        if (!dbRef || !currentUser) return;
        const oldName = "mj”lnirmining.png";
        const newName = "mjoelnirmining.png";
        
        dbRef.ref("fahrplanData/companyLogos").once("value").then((snap) => {
            const logos = snap.val() || {};
            let changed = false;
            Object.keys(logos).forEach(comp => {
                if (typeof logos[comp] === 'string' && logos[comp].includes(oldName)) {
                    logos[comp] = logos[comp].replace(oldName, newName);
                    changed = true;
                }
            });
            if (changed) {
                dbRef.ref("fahrplanData/companyLogos").set(logos).catch(err => console.error("Migration Logo Fehler:", err));
                setCompanyLogos(logos);
            }
        });

        dbRef.ref("fahrplanData/dayOverrides").once("value").then((snap) => {
            const overrides = snap.val() || {};
            let changed = false;
            const updates = {};
            Object.keys(overrides).forEach(dateKey => {
                const day = overrides[dateKey];
                if (day && typeof day.dayHeaderImage === 'string' && day.dayHeaderImage.includes(oldName)) {
                    updates[`${dateKey}/dayHeaderImage`] = day.dayHeaderImage.replace(oldName, newName);
                    changed = true;
                }
            });
            if (changed) {
                dbRef.ref("fahrplanData/dayOverrides").update(updates).catch(err => console.error("Migration Day Fehler:", err));
            }
        });

        dbRef.ref("fahrplanData/customGallery").once("value").then((snap) => {
            const gallery = snap.val() || [];
            let changed = false;
            const updatedGallery = gallery.map(fn => {
                if (fn.includes(oldName)) { changed = true; return fn.replace(oldName, newName); }
                return fn;
            });
            if (changed) {
                dbRef.ref("fahrplanData/customGallery").set(updatedGallery);
                setCustomGalleryImages(updatedGallery);
            }
        });
    }, [dbRef, currentUser]);

    useEffect(() => {
        if (!activeYear || !dbRef) return;
        if (loadedYearRef.current === activeYear) return;
        loadedYearRef.current = activeYear;

        const yearRef = dbRef.ref(`fahrplanData/store/${activeYear}`);
        yearRef.on("value", (snap) => {
            const yearData = snap.val();
            setStore(prev => {
                let yData;
                if (yearData && Array.isArray(yearData) && yearData.length > 0) {
                    yData = repairYear(activeYear, yearData, null, null, null);
                } else if (yearData && typeof yearData === 'object') {
                    yData = repairYear(activeYear, yearData, null, null, null);
                } else {
                    yData = generateCalendarYear(activeYear);
                }

                // Automatisches Ersetzen von 'X' durch 'OFFEN' in allen Jahren AUSSER 2026
                if (Number(activeYear) !== 2026) {
                    yData.forEach(m => {
                        (m.weeks || []).forEach(w => {
                            if (w.driverLeft === 'X' || !w.driverLeft) w.driverLeft = 'OFFEN';
                            if (w.driverRight === 'X' || !w.driverRight) w.driverRight = 'OFFEN';
                        });
                    });
                }

                return { ...prev, [activeYear]: yData };
            });
        });

        const stickersRef = dbRef.ref("fahrplanData/stickersByYear");
        stickersRef.once("value").then((snap) => {
            const allStickers = snap.val() || {};
            setStickersByYear(prev => {
                if (prev[activeYear] && prev[activeYear].length > 0) return prev;
                return { ...prev, [activeYear]: allStickers[activeYear] || [] };
            });
        });

        return () => { yearRef.off(); };
    }, [activeYear, dbRef]);

    const handleGoogleLogin = async () => {
        setAuthError(null);
        setAuthLoading(true);
        try {
            if (!window.firebase || !window.firebase.auth) {
                setAuthError("Firebase Auth ist noch nicht geladen.");
                setAuthLoading(false);
                return;
            }
            const provider = new window.firebase.auth.GoogleAuthProvider();
            await window.firebase.auth().signInWithPopup(provider);
        } catch (err) {
            setAuthError("Fehler beim Google-Login: " + (err.message || err.code));
            setAuthLoading(false);
        }
    };

    const handleLogout = () => { if (window.firebase && window.firebase.auth) window.firebase.auth().signOut(); };

    const saveActiveYear = (year, yearData) => {
        if (!dbRef || !currentUser || !year) return;
        const cleanYearData = yearData.map(month => ({
            ...month,
            weeks: month.weeks.filter(w => !w.isGhostWeek)
        }));
        dbRef.ref(`fahrplanData/store/${year}`).set(cleanYearData).catch(err => console.error("Save Fehler:", err));
    };

    const saveToFirebase = (newStore = store, newLogos = companyLogos, newStickersMap = stickersByYear, newBadges = badgeImages, newVacations = ingameVacations, newYearImages = yearImages, newSeasonal = seasonalVacations, newInfoBlocks = infoBoardBlocks, newSeasonalBgs = seasonalBgImages, newCustomComps = customCompanies, newDeletedComps = deletedCompanies) => {
        if (!dbRef || !currentUser) return;
        dbRef.ref("fahrplanData/companyLogos").set(newLogos).catch(err => console.error(err));
        dbRef.ref("fahrplanData/customCompanies").set(newCustomComps).catch(err => console.error(err));
        dbRef.ref("fahrplanData/deletedCompanies").set(newDeletedComps).catch(err => console.error(err));
        dbRef.ref("fahrplanData/stickersByYear").set(newStickersMap).catch(err => console.error(err));
        dbRef.ref("fahrplanData/badgeImages").set(newBadges).catch(err => console.error(err));
        dbRef.ref("fahrplanData/ingameVacations").set(newVacations).catch(err => console.error(err));
        dbRef.ref("fahrplanData/yearImages").set(newYearImages).catch(err => console.error(err));
        dbRef.ref("fahrplanData/seasonalVacations").set(newSeasonal).catch(err => console.error(err));
        dbRef.ref("fahrplanData/seasonalBgImages").set(newSeasonalBgs).catch(err => console.error(err));
        dbRef.ref("fahrplanData/infoBoardBlocks").set(newInfoBlocks).catch(err => console.error(err));
        if (activeYear && newStore[activeYear]) saveActiveYear(activeYear, newStore[activeYear]);
    };

    const saveSingleMonthField = (year, mIdx, field, val) => {
        if (!dbRef || !currentUser) return;
        dbRef.ref(`fahrplanData/store/${year}/${mIdx}/${field}`).set(val).catch(err => console.error("Granular Save Fehler:", err));
    };

    const logActivity = (action, details = '') => {
        if (!dbRef || !currentUser) return;
        const email = (currentUser.email || '').toLowerCase().trim();
        dbRef.ref("fahrplanData/activityLog").push({
            email,
            user: email.includes('stahmeln05') ? 'Tabi' : 'John',
            action,
            details,
            timestamp: Date.now()
        }).catch(() => {});
    };

    const saveSingleDayToFirebase = (fullDate, dayData) => {
        if (!dbRef || !fullDate || !currentUser) return;
        dbRef.ref(`fahrplanData/dayOverrides/${fullDate}`).set(dayData).catch(err => console.error(err));
    };

    const currentYearStickers = activeYear ? (stickersByYear[activeYear] || []) : [];

    const syncStickerToAllYears = (newStickersMap, changedSticker) => {
        if (!changedSticker) return newStickersMap;
        const updatedMap = { ...newStickersMap };
        yearList.forEach(y => {
            const list = updatedMap[y] ? [...updatedMap[y]] : [];
            const idx = list.findIndex(s => s.id === changedSticker.id);
            if (idx !== -1) list[idx] = { ...changedSticker };
            else list.push({ ...changedSticker });
            updatedMap[y] = list;
        });
        return updatedMap;
    };

    const pushToUndo = (currentStickersMap) => { setUndoStack(prev => [...prev.slice(-19), JSON.parse(JSON.stringify(currentStickersMap))]); setRedoStack([]); };
    const handleUndo = () => { if (undoStack.length === 0 || !activeYear) return; const prevState = undoStack[undoStack.length - 1]; setUndoStack(prev => prev.slice(0, -1)); setRedoStack(prev => [...prev, JSON.parse(JSON.stringify(stickersByYear))]); setStickersByYear(prevState); saveToFirebase(store, companyLogos, prevState); };
    const handleRedo = () => { if (redoStack.length === 0 || !activeYear) return; const nextState = redoStack[redoStack.length - 1]; setRedoStack(prev => prev.slice(0, -1)); setUndoStack(prev => [...prev, JSON.parse(JSON.stringify(stickersByYear))]); setStickersByYear(nextState); saveToFirebase(store, companyLogos, nextState); };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isDecoMode) return;
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); handleUndo(); }
            else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); handleRedo(); }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isDecoMode, undoStack, redoStack, stickersByYear]);

    const updateStickerPos = (id, x, y, monthIdx, offsetY) => {
        if (!activeYear) return;
        pushToUndo(stickersByYear);
        const yearListStk = currentYearStickers.map(s => s.id === id ? { ...s, x, y, monthIdx, offsetY } : s);
        let newStickersMap = { ...stickersByYear, [activeYear]: yearListStk };
        const changedSticker = yearListStk.find(s => s.id === id);
        newStickersMap = syncStickerToAllYears(newStickersMap, changedSticker);
        setStickersByYear(newStickersMap);
        saveToFirebase(store, companyLogos, newStickersMap);
    };

    const updateStickerFields = (id, patch) => {
        if (!activeYear) return;
        pushToUndo(stickersByYear);
        const updated = currentYearStickers.map(s => s.id === id ? { ...s, ...patch } : s);
        let newMap = { ...stickersByYear, [activeYear]: updated };
        const changed = updated.find(s => s.id === id);
        if (!('visibleYears' in patch)) {
            newMap = syncStickerToAllYears(newMap, changed);
        }
        setStickersByYear(newMap);
        saveToFirebase(store, companyLogos, newMap);
    };

    const selectSticker = (id) => {
        if (isMergeMode) { setMergeIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]); return; }
        setSelectedStickerId(prev => prev === id ? null : id);
    };
    const toggleMergeMode = () => { setIsMergeMode(m => !m); setMergeIds([]); setSelectedStickerId(null); };
    const mergeSelectedStickers = (direction) => {
        if (!activeYear || mergeIds.length < 2) return;
        const parts = mergeIds.map(id => currentYearStickers.find(s => s.id === id)).filter(Boolean);
        if (parts.length < 2) return;
        pushToUndo(stickersByYear);
        const sameDir = (p) => p.isMergedGroup && (p.direction || 'vertical') === direction;
        const base = parts.find(sameDir);
        const ordered = base ? [base, ...parts.filter(p => p !== base)] : parts;
        const first = ordered[0];
        const toItems = (p) => {
            const pw = p.width || 300;
            if (!p.isMergedGroup) return [{ src: p.src, w: pw }];
            const dir = p.direction || 'vertical';
            const list = p.sources.map(it => typeof it === 'string' ? { src: it, w: dir === 'horizontal' ? pw / p.sources.length : pw } : it);
            return dir === direction ? list : [{ sources: list, direction: dir, w: pw }];
        };
        const sources = ordered.flatMap(toItems);
        const itemW = (it) => typeof it.w === 'number' ? it.w : 300;
        let totalW = direction === 'horizontal' ? sources.reduce((a, it) => a + itemW(it), 0) : Math.max(...sources.map(itemW));
        const maxW = Math.max(200, getLayoutWidth() - 60);
        const scale = totalW > maxW ? maxW / totalW : 1;
        totalW = Math.round(totalW * scale);
        const merged = {
            id: 'stk_' + Date.now(),
            isMergedGroup: true,
            sources: scale < 1 ? sources.map(function sc(it) { return { ...it, w: it.w * scale }; }) : sources,
            direction,
            x: Math.max(10, Math.min(first.x, getLayoutWidth() - totalW - 20)),
            y: first.y, monthIdx: first.monthIdx, offsetY: first.offsetY,
            width: totalW
        };
        const removeIds = new Set(mergeIds);
        const newMap = {};
        Object.keys(stickersByYear).forEach(y => { newMap[y] = (stickersByYear[y] || []).filter(s => !removeIds.has(s.id)); });
        let finalMap = syncStickerToAllYears(newMap, merged);
        setStickersByYear(finalMap);
        if (dbRef && currentUser) dbRef.ref("fahrplanData/stickersByYear").set(finalMap).catch(err => console.error(err));
        setMergeIds([]);
        setIsMergeMode(false);
        setSelectedStickerId(merged.id);
    };
    const closeStickerPanel = () => setSelectedStickerId(null);

    useEffect(() => {
        if (!isDecoMode) { setSelectedStickerId(null); setIsMergeMode(false); setMergeIds([]); }
    }, [isDecoMode]);

    useEffect(() => {
        const onKey = (e) => {
            if (!isDecoMode) return;
            if (e.key === 'Escape') { if (isMergeMode) { setIsMergeMode(false); setMergeIds([]); } else setSelectedStickerId(null); }
            if (e.key === 'Delete' || e.key === 'Backspace') {
                const tgt = e.target;
                if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA')) return;
                if (selectedStickerId) {
                    e.preventDefault();
                    deleteSticker(selectedStickerId);
                    setSelectedStickerId(null);
                }
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isDecoMode, selectedStickerId, isMergeMode]);

    const deleteSticker = (id) => {
        if (!activeYear) return;
        pushToUndo(stickersByYear);
        const newStickersMap = {};
        Object.keys(stickersByYear).forEach(y => { newStickersMap[y] = (stickersByYear[y] || []).filter(s => s.id !== id); });
        setStickersByYear(newStickersMap);
        if (dbRef && currentUser) dbRef.ref("fahrplanData/stickersByYear").set(newStickersMap).catch(err => console.error(err));
    };

    const getLayoutWidth = () => document.getElementById('mainBody')?.clientWidth || window.innerWidth || 1200;
    const getViewportCenterPos = () => {
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const viewportHeight = window.innerHeight || 800;
        const viewportWidth = window.innerWidth || 1200;
        const layoutLeft = document.getElementById('mainBody')?.getBoundingClientRect().left || 0;
        const targetY = Math.max(20, Math.round(scrollY + (viewportHeight / 2) - 150));
        const posData = getMonthPositionData(targetY);
        return { x: Math.max(20, Math.round((viewportWidth / 2) - 150 - layoutLeft)), y: targetY, monthIdx: posData.monthIdx, offsetY: posData.offsetY };
    };

    const handleGalleryPick = (fileName) => {
        const path = `/Bilder/${fileName}`;
        if (galleryTarget === 'sticker') {
            pushToUndo(stickersByYear);
            const centerPos = getViewportCenterPos();
            const newStickerObj = { id: 'stk_' + Date.now(), src: path, x: centerPos.x, y: centerPos.y, monthIdx: centerPos.monthIdx, offsetY: centerPos.offsetY, width: 300 };
            const yearListStk = [...currentYearStickers, newStickerObj];
            let newStickersMap = { ...stickersByYear, [activeYear]: yearListStk };
            newStickersMap = syncStickerToAllYears(newStickersMap, newStickerObj);
            setStickersByYear(newStickersMap);
            if (dbRef && currentUser) dbRef.ref("fahrplanData/stickersByYear").set(newStickersMap).catch(err => console.error(err));
        } else if (galleryTarget === 'monthImage') {
            const inp = document.getElementById('tempMonthImgUrl');
            if (inp) inp.value = path;
        } else if (galleryTarget === 'monthBgImage') {
            const inp = document.getElementById('tempMonthBgUrl');
            if (inp) inp.value = path;
        } else if (galleryTarget === 'yearImage') {
            const inp = document.getElementById('tempYearImgInput');
            if (inp) inp.value = path;
        } else if (galleryTarget === 'seasonalBg') {
            const updatedBgs = { ...seasonalBgImages, [editingSeasonData.id]: path };
            setSeasonalBgImages(updatedBgs);
        } else if (galleryTarget === 'companyLogo') {
            const updated = { ...companyLogos, [editingCompanyLogo]: path };
            setCompanyLogos(updated);
            if (dbRef && currentUser) dbRef.ref("fahrplanData/companyLogos").set(updated).catch(err => console.error(err));
            setEditingCompanyLogo(null);
        }
        setShowGalleryModal(false);
    };

    const handleGalleryAddManual = (manualName) => {
        if (!customGalleryImages.includes(manualName)) {
            const updatedGallery = [...customGalleryImages, manualName];
            setCustomGalleryImages(updatedGallery);
            if (dbRef && currentUser) dbRef.ref("fahrplanData/customGallery").set(updatedGallery);
        }
        handleGalleryPick(manualName);
    };

    const duplicateSticker = (id) => {
        if (!activeYear) return;
        const stk = currentYearStickers.find(s => s.id === id);
        if (!stk) return;
        pushToUndo(stickersByYear);
        const centerPos = getViewportCenterPos();
        const newStickerObj = JSON.parse(JSON.stringify(stk));
        newStickerObj.id = 'stk_' + Date.now();
        newStickerObj.x = centerPos.x + 20;
        newStickerObj.y = centerPos.y + 20;
        newStickerObj.monthIdx = centerPos.monthIdx;
        newStickerObj.offsetY = centerPos.offsetY + 20;
        const yearListStk = [...currentYearStickers, newStickerObj];
        let newStickersMap = { ...stickersByYear, [activeYear]: yearListStk };
        newStickersMap = syncStickerToAllYears(newStickersMap, newStickerObj);
        setStickersByYear(newStickersMap);
        saveToFirebase(store, companyLogos, newStickersMap);
    };

    const scrollToMonth = (mIdx) => { const el = document.getElementById(`month-sec-${mIdx}`); if (el) el.scrollIntoView({ behavior: 'smooth' }); };

    const [isViewFadingOut, setIsViewFadingOut] = useState(false);
    const pendingViewScrollDateRef = useRef(null);
    const savedPlannerScrollYRef = useRef(0);
    const restorePlannerScrollRef = useRef(false);

    const switchViewMode = (newMode) => {
        if (newMode === viewMode || isViewFadingOut) return;

        const isSyncPair =
            (viewMode === 'fahrplan' && newMode === 'stunden') ||
            (viewMode === 'stunden' && newMode === 'fahrplan');

        if (isSyncPair) {
            // Wochen-Position zwischen Fahrten und Stunden synchronisieren
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            let bestDate = null;
            let bestDist = Infinity;
            document.querySelectorAll('[id^="day-node-"]').forEach(el => {
                const r = el.getBoundingClientRect();
                if (r.height === 0 || r.width === 0) return;
                const dy = Math.abs((r.top + r.height / 2) - centerY);
                const dx = Math.abs((r.left + r.width / 2) - centerX);
                const dist = dy * 1000 + dx;
                if (dist < bestDist) {
                    bestDist = dist;
                    bestDate = el.id.replace('day-node-', '');
                }
            });
            pendingViewScrollDateRef.current = bestDate;
            restorePlannerScrollRef.current = false;
        } else if (newMode === 'jahresplaner') {
            // Aktuelle Scroll-Position von Fahrten/Stunden merken, bevor Jahresplaner geöffnet wird
            savedPlannerScrollYRef.current = window.scrollY;
            pendingViewScrollDateRef.current = null;
            restorePlannerScrollRef.current = false;
        } else if (viewMode === 'jahresplaner') {
            // Beim Verlassen des Jahresplaners genau die vorherige Position wiederherstellen
            pendingViewScrollDateRef.current = null;
            restorePlannerScrollRef.current = true;
        }

        setIsViewFadingOut(true);

        setTimeout(() => {
            setViewMode(newMode);
        }, 200);
    };

    useEffect(() => {
        if (!pendingViewScrollDateRef.current && !restorePlannerScrollRef.current && !isViewFadingOut) return;
        const timer = setTimeout(() => {
            const targetDate = pendingViewScrollDateRef.current;
            pendingViewScrollDateRef.current = null;

            if (targetDate) {
                const candidates = Array.from(document.querySelectorAll(`[id="day-node-${targetDate}"]`));
                const el = candidates.find(c => c.offsetHeight > 0) || candidates[0];
                if (el) {
                    const target = viewMode === 'stunden' ? (el.closest('.liquid-glass-inner') || el) : el;
                    target.scrollIntoView({ behavior: 'auto', block: 'center' });
                }
            } else if (viewMode === 'jahresplaner') {
                window.scrollTo({ top: 0, behavior: 'auto' });
            } else if (restorePlannerScrollRef.current) {
                restorePlannerScrollRef.current = false;
                window.scrollTo({ top: savedPlannerScrollYRef.current, behavior: 'auto' });
            }

            requestAnimationFrame(() => {
                setIsViewFadingOut(false);
            });
        }, 55);
        return () => clearTimeout(timer);
    }, [viewMode]);

    useEffect(() => {
        if (!activeModal) return;
        const html = document.documentElement;
        const prevOverflow = html.style.overflow;
        const prevGutter = html.style.scrollbarGutter;
        html.style.scrollbarGutter = 'stable';
        html.style.overflow = 'hidden';
        return () => {
            html.style.overflow = prevOverflow;
            html.style.scrollbarGutter = prevGutter;
        };
    }, [activeModal]);

    const handleJumpToToday = () => {
        
        const now = new Date();
        const currYear = now.getFullYear();
        const currMonth = now.getMonth();
        const dayStr = String(now.getDate()).padStart(2, '0');
        const monthStr = String(currMonth + 1).padStart(2, '0');
        const isoToday = `${currYear}-${monthStr}-${dayStr}`;
        if (activeYear !== currYear) {
            if (yearList.includes(currYear)) {
                setActiveYear(currYear);
                setTimeout(() => { scrollToMonth(currMonth); const el = document.getElementById(`day-node-${isoToday}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 500);
            }
        } else {
            const el = document.getElementById(`day-node-${isoToday}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            else scrollToMonth(currMonth);
        }
    };

    useEffect(() => {
        if (isDecoMode) document.body.classList.add("deco-mode-active"); else document.body.classList.remove("deco-mode-active");
        if (isMultiSelectMode) document.body.classList.add("multi-select-active"); else document.body.classList.remove("multi-select-active");
    }, [isDecoMode, isMultiSelectMode]);

    const toggleMultiSelectMode = () => {
        if (isMultiSelectMode) {
            setIsMultiSelectMode(false);
            setMultiSelectedDates([]);
        } else {
            setIsMultiSelectMode(true);
            setMultiSelectedDates([]);
        }
    };

    const toggleMultiSelectDate = (fullDate) => {
        if (!isMultiSelectMode) return;
        setMultiSelectedDates(prev => prev.includes(fullDate) ? prev.filter(d => d !== fullDate) : [...prev, fullDate]);
    };

    const applyMultiSelect = () => {
        if (!activeYear || multiSelectedDates.length === 0) return;
        const newStore = JSON.parse(JSON.stringify(store));
        const changedDates = [];
        multiSelectedDates.forEach(fullDate => {
            for (let mi = 0; mi < newStore[activeYear].length; mi++) {
                const weeks = newStore[activeYear][mi].weeks || [];
                for (let wi = 0; wi < weeks.length; wi++) {
                    const days = weeks[wi].days || [];
                    for (let di = 0; di < days.length; di++) {
                        const d = days[di];
                        if (d.fullDate === fullDate) {
                            const [, trueMm] = fullDate.split('-');
                            const trueMonthIdx = parseInt(trueMm, 10) - 1;
                            if (trueMonthIdx !== mi) continue;
                            if (multiSelectType === 'FAHRT') {
                                d.isFrei = false;
                                d.freiType = 'FREI';
                                d.startCity = ''; d.startFlag = ''; d.destCity = ''; d.destFlag = '';
                                d.durationHours = ''; d.durationMins = ''; d.cargo = ''; d.startComp = ''; d.destComp = '';
                                d.customFont = ''; d.customFontColor = 'auto'; d.dayEmoji = ''; d.dayHeaderImage = '';
                                d.route1Badge = ''; d.route2Badge = '';
                                d.isConvoy = false; d.convoyUrl = ''; d.convoyRouteImg = ''; d.convoyServer = ''; d.convoyMeetup = ''; d.convoyDeparture = '';
                                d.isDoubleRoute = false;
                                d.startCity2 = ''; d.startFlag2 = ''; d.destCity2 = ''; d.destFlag2 = '';
                                d.durationHours2 = ''; d.durationMins2 = ''; d.cargo2 = ''; d.startComp2 = ''; d.destComp2 = '';
                            } else {
                                d.isFrei = true;
                                d.freiType = multiSelectType;
                            }
                            changedDates.push({ fullDate, day: d });
                        }
                    }
                }
            }
        });
        setStore(newStore);
        changedDates.forEach(({ fullDate, day }) => saveSingleDayToFirebase(fullDate, day));
        saveActiveYear(activeYear, newStore[activeYear]);
        logActivity('Multi-Auswahl', `${changedDates.length} Tage auf ${multiSelectType} gesetzt`);
        setMultiSelectedDates([]);
        setIsMultiSelectMode(false);
    };

    const handlePlanerDayClick = (mIdx, fullDate) => {
        const monthObj = store[activeYear]?.[mIdx];
        if (!monthObj || !monthObj.weeks) return;
        for (let wi = 0; wi < monthObj.weeks.length; wi++) {
            for (let di = 0; di < monthObj.weeks[wi].days.length; di++) {
                const candidate = monthObj.weeks[wi].days[di];
                if (candidate && candidate.fullDate === fullDate) {
                    const [, trueMm] = fullDate.split('-');
                    const trueMonthIdx = parseInt(trueMm, 10) - 1;
                    if (trueMonthIdx !== mIdx) return;
                    setPreviewDayData({ day: candidate, mIdx, wIdx: wi, dIdx: di });
                    return;
                }
            }
        }
    };

    const openEditFahrt = (mIdx, wIdx, dIdx) => {
        const clickedDay = store[activeYear]?.[mIdx]?.weeks?.[wIdx]?.days?.[dIdx];
        if (!clickedDay || !clickedDay.fullDate) return;

        if (isMultiSelectMode) {
            const [, trueMm] = clickedDay.fullDate.split('-');
            const trueMonthIdx = parseInt(trueMm, 10) - 1;
            if (trueMonthIdx !== mIdx) return;
            toggleMultiSelectDate(clickedDay.fullDate);
            return;
        }

        const [, trueMm] = clickedDay.fullDate.split('-');
        const trueMonthIdx = parseInt(trueMm, 10) - 1;
        if (trueMonthIdx !== mIdx) return;

        setEditTarget({ mIdx, wIdx, dIdx, fullDate: clickedDay.fullDate });

        setEditDayForm({
            isFrei: !!clickedDay.isFrei, freiType: clickedDay.freiType || 'FREI', emoji: clickedDay.dayEmoji || '', dayHeaderImage: clickedDay.dayHeaderImage || '',
            startCity: clickedDay.startCity || '', startFlag: clickedDay.startFlag || '', destCity: clickedDay.destCity || '', destFlag: clickedDay.destFlag || '',
            durationHours: clickedDay.durationHours || '', durationMins: clickedDay.durationMins || '', cargo: clickedDay.cargo || '',
            startComp: clickedDay.startComp || '', destComp: clickedDay.destComp || '', customFont: clickedDay.customFont || '',
            customFontColor: clickedDay.customFontColor || 'auto', route1Badge: clickedDay.route1Badge || '', route2Badge: clickedDay.route2Badge || '', dayNote: clickedDay.dayNote || '',
            isConvoy: !!clickedDay.isConvoy, convoyUrl: clickedDay.convoyUrl || '', convoyRouteImg: clickedDay.convoyRouteImg || '',
            convoyServer: clickedDay.convoyServer || '', convoyMeetup: clickedDay.convoyMeetup || '', convoyDeparture: clickedDay.convoyDeparture || '',
            isDoubleRoute: !!clickedDay.isDoubleRoute,
            startCity2: clickedDay.startCity2 || '', startFlag2: clickedDay.startFlag2 || '', destCity2: clickedDay.destCity2 || '', destFlag2: clickedDay.destFlag2 || '',
            durationHours2: clickedDay.durationHours2 || '', durationMins2: clickedDay.durationMins2 || '', cargo2: clickedDay.cargo2 || '',
            startComp2: clickedDay.startComp2 || '', destComp2: clickedDay.destComp2 || ''
        });
        setPreviewDayData(null);
        setActiveModal('editFahrt');
    };

    const saveDayModal = (formData = editDayForm) => {
        const { fullDate, mIdx, wIdx, dIdx } = editTarget;
        if (!fullDate || mIdx === null || wIdx === null || dIdx === null) return;
        
        const newStore = JSON.parse(JSON.stringify(store));
        const targetDay = newStore[activeYear]?.[mIdx]?.weeks?.[wIdx]?.days?.[dIdx];
        
        if (!targetDay) return;

        const updatedDayObj = {
            ...targetDay,
            isFrei: formData.isFrei, freiType: formData.freiType,
            dayEmoji: formData.emoji, dayHeaderImage: formData.dayHeaderImage,
            startCity: formData.startCity, startFlag: formData.startFlag,
            destCity: formData.destCity, destFlag: formData.destFlag,
            durationHours: formData.durationHours, durationMins: formData.durationMins,
            cargo: formData.cargo, startComp: formData.startComp, destComp: formData.destComp,
            customFont: formData.customFont, customFontColor: formData.customFontColor, dayNote: (formData.dayNote || '').trim(),
            route1Badge: formData.route1Badge, route2Badge: formData.route2Badge,
            isConvoy: formData.isConvoy, convoyUrl: formData.convoyUrl, convoyRouteImg: formData.convoyRouteImg,
            convoyServer: formData.convoyServer, convoyMeetup: formData.convoyMeetup, convoyDeparture: formData.convoyDeparture,
            isDoubleRoute: formData.isDoubleRoute,
            startCity2: formData.startCity2, startFlag2: formData.startFlag2,
            destCity2: formData.destCity2, destFlag2: formData.destFlag2,
            durationHours2: formData.durationHours2, durationMins2: formData.durationMins2,
            cargo2: formData.cargo2, startComp2: formData.startComp2, destComp2: formData.destComp2
        };

        newStore[activeYear][mIdx].weeks[wIdx].days[dIdx] = updatedDayObj;
        setStore(newStore);
        saveSingleDayToFirebase(fullDate, updatedDayObj);
        saveActiveYear(activeYear, newStore[activeYear]);
        logActivity('Tag bearbeitet', `${fullDate}${formData.isFrei ? ` (${formData.freiType || 'FREI'})` : `: ${formData.startCity || '?'} ➔ ${formData.destCity || '?'}`}`);
        setActiveModal(null);
        if (dbRef) dbRef.ref("fahrplanData/lastSavedDate").set(fullDate);
    };

    const deleteDayEntry = () => {
        const { fullDate, mIdx, wIdx, dIdx } = editTarget;
        if (!fullDate || mIdx === null || wIdx === null || dIdx === null) return;
        const newStore = JSON.parse(JSON.stringify(store));
        const targetDay = newStore[activeYear]?.[mIdx]?.weeks?.[wIdx]?.days?.[dIdx];
        if (!targetDay || targetDay.fullDate !== fullDate) return;

        const resetDay = {
            date: targetDay.date, fullDate: targetDay.fullDate, dayNum: targetDay.dayNum,
            monthIdx: targetDay.monthIdx, isOtherMonth: targetDay.isOtherMonth,
            isFrei: false, freiType: 'FREI',
            startCity: '', startFlag: '', destCity: '', destFlag: '',
            durationHours: '', durationMins: '', cargo: '', startComp: '', destComp: '',
            customFont: '', customFontColor: 'auto', dayEmoji: '', dayHeaderImage: '', dayNote: '',
            route1Badge: '', route2Badge: '',
            isConvoy: false, convoyUrl: '', convoyRouteImg: '', convoyServer: '', convoyMeetup: '', convoyDeparture: '',
            isDoubleRoute: false,
            startCity2: '', startFlag2: '', destCity2: '', destFlag2: '',
            durationHours2: '', durationMins2: '', cargo2: '', startComp2: '', destComp2: ''
        };

        newStore[activeYear][mIdx].weeks[wIdx].days[dIdx] = resetDay;
        setStore(newStore);
        saveSingleDayToFirebase(fullDate, resetDay);
        saveActiveYear(activeYear, newStore[activeYear]);
        logActivity('Tag gelöscht', fullDate);
        setActiveModal(null);
        if (dbRef) dbRef.ref("fahrplanData/lastSavedDate").set(fullDate);
    };

    const renameCompany = (oldName, newName) => {
        const trimmed = (newName || '').trim();
        if (!trimmed || trimmed === oldName) { setRenamingCompany(null); return; }

        const updatedCustom = customCompanies.filter(c => c !== oldName);
        if (!updatedCustom.includes(trimmed)) updatedCustom.push(trimmed);
        setCustomCompanies(updatedCustom);

        const updatedLogos = { ...companyLogos };
        if (updatedLogos[oldName]) {
            updatedLogos[trimmed] = updatedLogos[oldName];
            delete updatedLogos[oldName];
            setCompanyLogos(updatedLogos);
        }

        const updatedDeleted = deletedCompanies.map(c => c === oldName ? trimmed : c);
        setDeletedCompanies(updatedDeleted);

        const newStore = JSON.parse(JSON.stringify(store));
        const changedDays = [];
        Object.keys(newStore).forEach(y => {
            (newStore[y] || []).forEach(m => {
                (m.weeks || []).forEach(w => {
                    (w.days || []).forEach(d => {
                        let changed = false;
                        if (d.startComp === oldName) { d.startComp = trimmed; changed = true; }
                        if (d.destComp === oldName) { d.destComp = trimmed; changed = true; }
                        if (d.startComp2 === oldName) { d.startComp2 = trimmed; changed = true; }
                        if (d.destComp2 === oldName) { d.destComp2 = trimmed; changed = true; }
                        if (changed && d.fullDate) changedDays.push({ fullDate: d.fullDate, day: d });
                    });
                });
            });
        });
        setStore(newStore);

        if (dbRef && currentUser) {
            dbRef.ref("fahrplanData/customCompanies").set(updatedCustom).catch(err => console.error(err));
            dbRef.ref("fahrplanData/deletedCompanies").set(updatedDeleted).catch(err => console.error(err));
            dbRef.ref("fahrplanData/companyLogos").set(updatedLogos).catch(err => console.error(err));
            changedDays.forEach(({ fullDate, day }) => saveSingleDayToFirebase(fullDate, day));
            Object.keys(newStore).forEach(y => {
                if (newStore[y]) dbRef.ref(`fahrplanData/store/${y}`).set(newStore[y]).catch(err => console.error(err));
            });
        }

        setRenamingCompany(null);
        setRenameCompanyInput('');
    };

    const deleteCompany = (companyName) => {
        if (!companyName) return;
        
        const updatedCustom = customCompanies.filter(c => c !== companyName);
        setCustomCompanies(updatedCustom);
        
        let updatedDeleted = [...deletedCompanies];
        if (!updatedDeleted.includes(companyName)) {
            updatedDeleted.push(companyName);
        }
        setDeletedCompanies(updatedDeleted);

        const updatedLogos = { ...companyLogos };
        delete updatedLogos[companyName];
        setCompanyLogos(updatedLogos);

        const newStore = JSON.parse(JSON.stringify(store));
        const changedDays = [];
        Object.keys(newStore).forEach(y => {
            (newStore[y] || []).forEach(m => {
                (m.weeks || []).forEach(w => {
                    (w.days || []).forEach(d => {
                        let changed = false;
                        if (d.startComp === companyName) { d.startComp = ''; changed = true; }
                        if (d.destComp === companyName) { d.destComp = ''; changed = true; }
                        if (d.startComp2 === companyName) { d.startComp2 = ''; changed = true; }
                        if (d.destComp2 === companyName) { d.destComp2 = ''; changed = true; }
                        if (changed && d.fullDate) changedDays.push({ fullDate: d.fullDate, day: d });
                    });
                });
            });
        });
        setStore(newStore);
        if (dbRef && currentUser) {
            dbRef.ref("fahrplanData/customCompanies").set(updatedCustom).catch(err => console.error(err));
            dbRef.ref("fahrplanData/deletedCompanies").set(updatedDeleted).catch(err => console.error(err));
            dbRef.ref("fahrplanData/companyLogos").set(updatedLogos).catch(err => console.error(err));
            changedDays.forEach(({ fullDate, day }) => saveSingleDayToFirebase(fullDate, day));
            Object.keys(newStore).forEach(y => {
                if (newStore[y]) dbRef.ref(`fahrplanData/store/${y}`).set(newStore[y]).catch(err => console.error(err));
            });
        }
    };

    const removeCompanyLogo = (companyName) => {
        const updated = { ...companyLogos };
        delete updated[companyName];
        setCompanyLogos(updated);
        if (dbRef && currentUser) dbRef.ref("fahrplanData/companyLogos").set(updated).catch(err => console.error(err));
    };

    const openAddBannerModal = (mIdx, wIdx) => {
        const weekDays = store[activeYear]?.[mIdx]?.weeks?.[wIdx]?.days || [];
        const firstActiveIdx = weekDays.findIndex(d => d.monthIdx === mIdx);
        const lastActiveIdx = 6 - [...weekDays].reverse().findIndex(d => d.monthIdx === mIdx);
        const defaultStart = firstActiveIdx !== -1 ? firstActiveIdx : 0;
        const defaultEnd = lastActiveIdx !== -1 ? lastActiveIdx : 6;
        setBannerTarget({ mIdx, wIdx, bannerId: null });
        setBannerForm({ text: '', pos: 'top', startDayIdx: defaultStart, endDayIdx: defaultEnd, color: '#4c1d95', fontClass: "font-['Outfit']", isBold: true, textColor: '#ffffff' });
        setActiveModal('bannerModal');
    };

    const openEditBannerModal = (mIdx, wIdx, bannerId, pos) => {
        const week = store[activeYear]?.[mIdx]?.weeks?.[wIdx];
        if (!week) return;
        const list = pos === 'top' ? (week.topBanners || []) : (week.bottomBanners || []);
        const b = list.find(item => item.id === bannerId);
        if (!b) return;
        setBannerTarget({ mIdx, wIdx, bannerId });
        setBannerForm({ text: b.text, pos: pos, startDayIdx: b.startDayIdx !== undefined ? b.startDayIdx : 0, endDayIdx: b.endDayIdx !== undefined ? b.endDayIdx : 6, color: b.color || '#4c1d95', fontClass: b.fontClass || "font-['Outfit']", isBold: b.isBold !== undefined ? b.isBold : true, textColor: b.textColor || '#ffffff' });
        setActiveModal('bannerModal');
    };

    const saveBannerModal = () => {
        const { mIdx, wIdx, bannerId } = bannerTarget;
        if (mIdx === null || wIdx === null) return;
        const newStore = JSON.parse(JSON.stringify(store));
        const targetWeek = newStore[activeYear]?.[mIdx]?.weeks?.[wIdx];
        if (!targetWeek) return;
        const newBanner = { id: bannerId || 'b_' + Date.now(), text: bannerForm.text, startDayIdx: parseInt(bannerForm.startDayIdx), endDayIdx: parseInt(bannerForm.endDayIdx), color: bannerForm.color, fontClass: bannerForm.fontClass || "font-['Outfit']", isBold: bannerForm.isBold, textColor: bannerForm.textColor || '#ffffff' };
        if (!targetWeek.topBanners) targetWeek.topBanners = [];
        if (!targetWeek.bottomBanners) targetWeek.bottomBanners = [];
        if (bannerId) {
            targetWeek.topBanners = targetWeek.topBanners.filter(b => b.id !== bannerId);
            targetWeek.bottomBanners = targetWeek.bottomBanners.filter(b => b.id !== bannerId);
        }
        if (bannerForm.pos === 'top') targetWeek.topBanners.push(newBanner);
        else targetWeek.bottomBanners.push(newBanner);
        setStore(newStore);
        saveActiveYear(activeYear, newStore[activeYear]);
        logActivity(bannerId ? 'Banner bearbeitet' : 'Banner erstellt', `"${bannerForm.text}" (${activeYear})`);
        setActiveModal(null);
    };

    const deleteBannerModal = () => {
        const { mIdx, wIdx, bannerId } = bannerTarget;
        if (!bannerId) return;
        const newStore = JSON.parse(JSON.stringify(store));
        const targetWeek = newStore[activeYear]?.[mIdx]?.weeks?.[wIdx];
        if (!targetWeek) return;
        targetWeek.topBanners = (targetWeek.topBanners || []).filter(b => b.id !== bannerId);
        targetWeek.bottomBanners = (targetWeek.bottomBanners || []).filter(b => b.id !== bannerId);
        setStore(newStore);
        saveActiveYear(activeYear, newStore[activeYear]);
        logActivity('Banner gelöscht', `KW ${targetWeek.kwNumber || ''} (${activeYear})`);
        setActiveModal(null);
    };

    const formatDuration = (h, m) => {
        if (!h && !m) return '-';
        if (h && m) return `${h}h ${m}m`;
        if (h) return `${h}h`;
        return `${m}m`;
    };

    const filterBannersForMonth = (banners, monthDays, mIdx) => {
        if (!banners || banners.length === 0) return [];
        return banners.filter(b => {
            const startDay = monthDays[b.startDayIdx];
            const endDay = monthDays[b.endDayIdx];
            const isStartInMonth = startDay && startDay.monthIdx === mIdx;
            const isEndInMonth = endDay && endDay.monthIdx === mIdx;
            return isStartInMonth || isEndInMonth;
        });
    };

    const getIngameVacationForDate = (fullDate) => {
        if (!fullDate || !ingameVacations.length) return null;
        return ingameVacations.find(v => fullDate >= v.start && fullDate <= v.end);
    };

    const handleBadgeFileUpload = async (e, badgeKey) => {
        const file = e.target.files[0];
        if (!file) return;
        const compressedBase64 = await compressImageFile(file, 256, 256, 0.9);
        const updatedBadges = { ...badgeImages, [badgeKey]: compressedBase64 };
        setBadgeImages(updatedBadges);
        localStorage.setItem(`grumpany_${badgeKey}`, compressedBase64);
        saveToFirebase(store, companyLogos, stickersByYear, updatedBadges);
    };

    const handleCompanyLogoUpload = async (e, companyName) => {
        const file = e.target.files[0];
        if (!file) return;
        const compressedBase64 = await compressImageFile(file, 256, 256, 0.9);
        const updated = { ...companyLogos, [companyName]: compressedBase64 };
        setCompanyLogos(updated);
        if (dbRef && currentUser) dbRef.ref("fahrplanData/companyLogos").set(updated).catch(err => console.error(err));
    };

    const allKnownCompanies = React.useMemo(() =>
        Array.from(new Set([...INITIAL_ALL_COMPANIES, ...customCompanies, ...Object.keys(companyLogos)]))
            .filter(c => !deletedCompanies.includes(c))
            .sort((a,b) => a.localeCompare(b)),
        [customCompanies, companyLogos, deletedCompanies]
    );

    const { cityFlagMap, allKnownCities } = React.useMemo(() => {
        const deletedSet = new Set(deletedCities.map(c => c.toLowerCase()));
        const map = new Map();
        const displayMap = new Map();

        Object.entries(ETS_CITIES_BY_FLAG).forEach(([flag, cities]) => {
            cities.forEach(city => {
                const lower = city.toLowerCase();
                if (!deletedSet.has(lower)) {
                    map.set(lower, flag);
                    displayMap.set(city, flag);
                }
            });
        });

        Object.entries(customCities || {}).forEach(([city, flag]) => {
            const lower = city.toLowerCase();
            if (!deletedSet.has(lower)) {
                map.set(lower, flag);
                displayMap.set(city, flag);
            }
        });

        const list = Array.from(displayMap.entries())
            .map(([name, flag]) => ({ name, flag }))
            .sort((a, b) => a.name.localeCompare(b.name, 'de'));

        return { cityFlagMap: map, allKnownCities: list };
    }, [customCities, deletedCities]);

    const calculateJahresplanerStats = () => {
        let countU = 0, countX = 0, countOffen = 0, countP = 0, countT = 0;
        let badgeCountT = 0, badgeCountP = 0;
        let driverDaysT = 0, driverDaysP = 0;
        const countedWeeks = new Set();

        (store[activeYear] || []).forEach(m => {
            (m.weeks || []).forEach(w => {
                const drv = w.driverLeft || 'OFFEN';
                if (w && w.kwNumber && !countedWeeks.has(w.kwNumber)) {
                    countedWeeks.add(w.kwNumber);
                    if (drv === 'URLAUB') countU++;
                    else if (drv === 'POKI') countP++;
                    else if (drv === 'TABI') countT++;
                    else if (drv === 'OFFEN') countOffen++;
                    else countX++;
                }
                (w.days || []).forEach(d => {
                    if (!d || d.isOtherMonth || d.isFrei) return;
                    const hasDrive = Boolean(d.startCity || d.destCity || d.durationHours || d.durationMins || d.isDoubleRoute);
                    if (!hasDrive) return;

                    const activeDrv = w.driverLeft || 'OFFEN';
                    const routesCount = d.isDoubleRoute ? 2 : 1;
                    if (activeDrv === 'TABI') driverDaysT += routesCount;
                    else if (activeDrv === 'POKI') driverDaysP += routesCount;

                    if (d.isDoubleRoute) {
                        if (d.route1Badge === 'T') badgeCountT++;
                        if (d.route1Badge === 'P') badgeCountP++;
                        if (d.route2Badge === 'T') badgeCountT++;
                        if (d.route2Badge === 'P') badgeCountP++;
                    } else if (d.dayHeaderImage) {
                        if (d.dayHeaderImage === badgeImages.badge1) badgeCountT++;
                        if (d.dayHeaderImage === badgeImages.badge2) badgeCountP++;
                    }
                });
            });
        });
        return { countU, countX, countOffen, countP, countT, badgeCountT, badgeCountP, driverDaysT, driverDaysP };
    };

    const calculatePromodsStrikes = () => {
        const strikePeriods = [];
        const seenBannerIds = new Set();
        const rawItems = [];

        (store[activeYear] || []).forEach((m, mIdx) => {
            (m.weeks || []).forEach((w) => {
                const allBanners = [...(w.topBanners || []), ...(w.bottomBanners || [])];
                allBanners.forEach(b => {
                    const textClean = (b.text || '').toLowerCase().trim();
                    if (!textClean.includes('promods streik')) return;
                    if (b.id && seenBannerIds.has(b.id)) return;
                    if (b.id) seenBannerIds.add(b.id);

                    const sIdx = b.startDayIdx !== undefined ? b.startDayIdx : 0;
                    const eIdx = b.endDayIdx !== undefined ? b.endDayIdx : 6;
                    const startDayObj = w.days?.[sIdx];
                    const endDayObj = w.days?.[eIdx];
                    const daysSpan = Math.max(1, (eIdx - sIdx) + 1);

                    rawItems.push({
                        kw: w.kwNumber,
                        startIso: startDayObj?.fullDate || '',
                        endIso: endDayObj?.fullDate || '',
                        startDayName: WEEKDAYS_SHORT[sIdx] || '',
                        endDayName: WEEKDAYS_SHORT[eIdx] || '',
                        startDate: startDayObj?.date || '',
                        endDate: endDayObj?.date || '',
                        daysSpan
                    });
                });
            });
        });

        rawItems.sort((a, b) => (a.startIso || '').localeCompare(b.startIso || ''));

        rawItems.forEach(item => {
            if (strikePeriods.length === 0) {
                strikePeriods.push({
                    startKw: item.kw,
                    endKw: item.kw,
                    startDayName: item.startDayName,
                    startDate: item.startDate,
                    endDayName: item.endDayName,
                    endDate: item.endDate,
                    startIso: item.startIso,
                    endIso: item.endIso,
                    totalDays: item.daysSpan
                });
                return;
            }

            const last = strikePeriods[strikePeriods.length - 1];
            // Wenn der Streik nahtlos weitergeht (z. B. KW fortlaufend oder gleiches Ende/Start)
            const isConsecutiveKw = item.kw === last.endKw || item.kw === last.endKw + 1;

            if (isConsecutiveKw) {
                last.endKw = Math.max(last.endKw, item.kw);
                last.endDayName = item.endDayName;
                last.endDate = item.endDate;
                last.endIso = item.endIso;
                last.totalDays += item.daysSpan;
            } else {
                strikePeriods.push({
                    startKw: item.kw,
                    endKw: item.kw,
                    startDayName: item.startDayName,
                    startDate: item.startDate,
                    endDayName: item.endDayName,
                    endDate: item.endDate,
                    startIso: item.startIso,
                    endIso: item.endIso,
                    totalDays: item.daysSpan
                });
            }
        });

        const totalStrikeDays = strikePeriods.reduce((acc, p) => acc + p.totalDays, 0);

        return { strikePeriods, totalStrikeDays };
    };

    const calculateAdvancedYearStats = () => {
        let maxDriveStreak = 0;
        let currentDriveStreak = 0;
        let driveStreakStart = null;
        let bestDriveStart = null;
        let bestDriveEnd = null;

        let maxFreeStreak = 0;
        let currentFreeStreak = 0;
        let freeStreakStart = null;
        let bestFreeStart = null;
        let bestFreeEnd = null;

        let totalTours = 0;
        let totalDrivingMinutes = 0;
        let drivenDaysCount = 0;
        let totalFreeDaysCount = 0;

        const allYearDays = [];
        (store[activeYear] || []).forEach(m => {
            (m.weeks || []).forEach(w => {
                (w.days || []).forEach(d => {
                    if (!d || d.isOtherMonth || !d.fullDate) return;
                    allYearDays.push(d);
                });
            });
        });

        const sortedDays = Array.from(new Map(allYearDays.map(d => [d.fullDate, d])).values())
            .sort((a, b) => a.fullDate.localeCompare(b.fullDate));

        sortedDays.forEach(d => {
            const hasDrive1 = Boolean(d.startCity || d.destCity || d.durationHours || d.durationMins);
            const hasDrive2 = Boolean(d.isDoubleRoute && (d.startCity2 || d.destCity2 || d.durationHours2 || d.durationMins2));
            const isDrivingDay = !d.isFrei && (hasDrive1 || hasDrive2);
            // Streng nur Tage, die explizit als FREI gesetzt wurden (weder Fahrt, noch X, noch leer/offen)
            const isRealFreeDay = Boolean(d.isFrei && d.freiType === 'FREI');

            if (isDrivingDay) {
                drivenDaysCount++;
                if (currentDriveStreak === 0) driveStreakStart = d.date;
                currentDriveStreak++;
                if (currentDriveStreak > maxDriveStreak) {
                    maxDriveStreak = currentDriveStreak;
                    bestDriveStart = driveStreakStart;
                    bestDriveEnd = d.date;
                }
                currentFreeStreak = 0;
                freeStreakStart = null;

                if (hasDrive1) {
                    totalTours++;
                    totalDrivingMinutes += parseTimeToMins(d.durationHours, d.durationMins);
                }
                if (hasDrive2) {
                    totalTours++;
                    totalDrivingMinutes += parseTimeToMins(d.durationHours2, d.durationMins2);
                }
            } else if (isRealFreeDay) {
                totalFreeDaysCount++;
                if (currentFreeStreak === 0) freeStreakStart = d.date;
                currentFreeStreak++;
                if (currentFreeStreak > maxFreeStreak) {
                    maxFreeStreak = currentFreeStreak;
                    bestFreeStart = freeStreakStart;
                    bestFreeEnd = d.date;
                }
                currentDriveStreak = 0;
                driveStreakStart = null;
            } else {
                currentDriveStreak = 0;
                driveStreakStart = null;
                currentFreeStreak = 0;
                freeStreakStart = null;
            }
        });

        // Aktive Wochen zählen (jede Kalenderwoche mit mindestens einer Fahrt)
        const activeKwSet = new Set();
        (store[activeYear] || []).forEach(m => {
            (m.weeks || []).forEach(w => {
                const hasDriveInWeek = (w.days || []).some(d => {
                    if (!d || d.isOtherMonth || d.isFrei) return false;
                    return Boolean(d.startCity || d.destCity || d.durationHours || d.durationMins || d.isDoubleRoute);
                });
                if (hasDriveInWeek && w.kwNumber) activeKwSet.add(w.kwNumber);
            });
        });

        // ⌀ Berechnet aus reiner Fahrzeit geteilt durch tatsächlich gefahrene Tage
        const avgMinsPerDrivenDay = drivenDaysCount > 0 ? Math.round(totalDrivingMinutes / drivenDaysCount) : 0;
        // ⌀ Berechnet aus reiner Fahrzeit geteilt durch aktive Fahrwochen
        const activeWeeksCount = activeKwSet.size;
        const avgMinsPerWeek = activeWeeksCount > 0 ? Math.round(totalDrivingMinutes / activeWeeksCount) : 0;

        return {
            maxDriveStreak,
            bestDriveStart,
            bestDriveEnd,
            maxFreeStreak,
            bestFreeStart,
            bestFreeEnd,
            drivenDaysCount,
            totalFreeDaysCount,
            totalTours,
            totalDrivingMinutes,
            avgMinsPerDrivenDay,
            avgMinsPerWeek,
            activeWeeksCount
        };
    };

    const isStatsView = viewMode === 'jahresplaner' || viewMode === 'infos';
    const jahresStats = activeYear && isStatsView ? calculateJahresplanerStats() : null;
    const promodsStrikeData = activeYear && isStatsView ? calculatePromodsStrikes() : null;
    const advancedStats = activeYear && isStatsView ? calculateAdvancedYearStats() : null;

    const currentYearSeasonals = (seasonalVacations && seasonalVacations[activeYear]) || [
        { id: 'fruehling', name: 'Frühling', emoji: '🌸', startDate: '', endDate: '', location: '', badgeChoice: 'P' },
        { id: 'sommer', name: 'Sommer', emoji: '☀️', startDate: '', endDate: '', location: '', badgeFirst: 'P', badgeSecond: 'T' },
        { id: 'herbst', name: 'Herbst', emoji: '🍂', startDate: '', endDate: '', location: '', badgeChoice: 'T' },
        { id: 'winter', name: 'Winter', emoji: '❄️', startDate: '', endDate: '', location: '', badgeFirst: 'T', badgeSecond: 'P' }
    ];

    const calculateAutoDuration = (start, end) => {
        if (!start || !end) return "-";
        const d1 = new Date(start);
        const d2 = new Date(end);
        const diffMs = d2 - d1;
        if (diffMs < 0 || isNaN(diffMs)) return "-";
        const days = Math.round(diffMs / 86400000) + 1;
        const weeks = Math.floor(days / 7);
        const restDays = days % 7;
        if (weeks > 0 && restDays > 0) return `${weeks} Wochen, ${restDays} Tage`;
        if (weeks > 0) return `${weeks} Wochen`;
        return `${days} Tage`;
    };

    // === NEU: Statistiken für einen Urlaubszeitraum berechnen ===
    const calculateVacationStats = (startDate, endDate) => {
        if (!startDate || !endDate) return null;
        let daysDriven = 0;
        let daysFree = 0;
        let totalMins = 0;
        let pRoutes = 0;
        let tRoutes = 0;

        (store[activeYear] || []).forEach(m => {
            (m.weeks || []).forEach(w => {
                (w.days || []).forEach(d => {
                    if (!d.fullDate || d.isOtherMonth) return;
                    if (d.fullDate >= startDate && d.fullDate <= endDate) {
                        const mins = parseTimeToMins(d.durationHours, d.durationMins) + (d.isDoubleRoute ? parseTimeToMins(d.durationHours2, d.durationMins2) : 0);
                        if (d.isFrei) {
                            daysFree++;
                        } else if (mins > 0) {
                            // Bei Doppelroute zählen beide Routen als gefahren
                            daysDriven += d.isDoubleRoute ? 2 : 1;
                            totalMins += mins;
                        }
                        if (d.isDoubleRoute) {
                            if (d.route1Badge === 'P') pRoutes++;
                            if (d.route1Badge === 'T') tRoutes++;
                            if (d.route2Badge === 'P') pRoutes++;
                            if (d.route2Badge === 'T') tRoutes++;
                        } else if (d.dayHeaderImage) {
                            if (d.dayHeaderImage === badgeImages.badge1) tRoutes++;
                            if (d.dayHeaderImage === badgeImages.badge2) pRoutes++;
                        }
                    }
                });
            });
        });

        return { daysDriven, daysFree, totalMins, pRoutes, tRoutes };
    };

    if (authLoading) {
        return (
            <div className="fixed inset-0 main-menu-bg z-[99999999] flex flex-col items-center justify-center text-white">
                <ExtraStyles />
                <div className="liquid-glass-card p-8 rounded-3xl border border-white/20 backdrop-blur-2xl flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="font-['Outfit'] font-bold text-lg">Prüfe Zugriffsberechtigung...</span>
                </div>
            </div>
        );
    }

    if (!currentUser) {
        return (
            <div className="fixed inset-0 main-menu-bg z-[99999999] flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto">
                <ExtraStyles />
                <div className="liquid-glass-card eurovision-popup w-full max-w-md p-8 sm:p-10 text-center space-y-6 border border-white/20 backdrop-blur-2xl bg-black/50 shadow-[0_0_120px_rgba(0,0,0,0.9)]">
                    <div className="flex justify-center">
                        <img src={resolveMediaUrl('/Bilder/ets2-logo.png')} className="max-h-24 object-contain drop-shadow-[0_15px_30px_rgba(126,34,206,0.8)]" alt="ETS2 Logo" onError={(e) => { e.target.onerror = null; e.target.src = "https://cdn.pressebox.de/a/072048efbed37f65/attachments/1618014.attachment/filename/Euro_Truck_Simulator_2_Logo.png"; }} />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-3xl sm:text-4xl font-black tracking-widest uppercase text-white font-['Outfit']">
                            FAHRPLAN <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c084fc] via-[#e879f9] to-[#f472b6]">GRUMPANY</span>
                        </h1>
                        <p className="text-xs text-purple-300 font-semibold tracking-wider uppercase">Geschützter Mitarbeiter-Bereich</p>
                    </div>
                    {authError && (<div className="p-3 bg-red-950/80 border border-red-500/50 rounded-2xl text-xs text-red-200 font-bold space-y-1 animate-popupScaleIn"><span className="text-base block">🚫</span><span>{authError}</span></div>)}
                    <div className="pt-2">
                        <button onClick={handleGoogleLogin} className="w-full py-3.5 px-6 rounded-2xl bg-white hover:bg-gray-100 text-gray-900 font-bold text-sm flex items-center justify-center gap-3 transition-all hover:scale-105 shadow-xl cursor-pointer">
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                            </svg>
                            <span>Mit Google anmelden</span>
                        </button>
                    </div>
                    <p className="text-[11px] text-gray-500 font-mono">Zugriff ausschließlich autorisiert für: johnlp1350@gmail.com & stahmeln05@gmail.com</p>
                </div>
            </div>
        );
    }

    const nowForToday = new Date();
    const todayIso = `${nowForToday.getFullYear()}-${String(nowForToday.getMonth() + 1).padStart(2, '0')}-${String(nowForToday.getDate()).padStart(2, '0')}`;

    const getTextColorStyle = (day, isOctober, isBirthday, isValentine, isSilvester31) => {
        if (isSilvester31) return { color: '#980000' };
        if (day.customFontColor === 'black') return { color: '#111111' };
        if (day.customFontColor === 'white') return { color: '#ffffff' };
        if (isBirthday) return { color: '#ffffff', textShadow: '0 2px 6px rgba(0,0,0,0.6)' };
        if (isOctober && !isValentine) return { color: '#000000' };
        if (isValentine) return { color: '#a64d79' };
        return {};
    };

    return (
        <div className="flex flex-col min-h-screen w-full relative overflow-x-clip max-w-full bg-[#07080b]" id="mainBody">
            <ExtraStyles />

            {activeYear && (
                <>
                    <div className="liquid-glass-nav-rounded nav-enter-anim px-3.5 py-2 flex items-center justify-between gap-3" style={{ position: 'fixed', top: 10, left: 10, right: 10, zIndex: 999980 }}>
                        {/* Links: Zurück + Monats-Navigation */}
                        <div className="flex items-center gap-1.5 overflow-x-auto overflow-y-hidden no-scrollbar flex-shrink py-5 -my-5 pr-2">
                            <button onClick={() => setActiveYear(null)} className="w-10 h-10 rounded-2xl liquid-glass-btn flex items-center justify-center text-gray-300 hover:text-white cursor-pointer flex-shrink-0 group" title="Zurück zum Hauptmenü">
                                <i className="fas fa-arrow-left text-sm text-purple-300 group-hover:-translate-x-0.5 transition-transform"></i>
                            </button>
                            <div className="h-6 w-[1px] bg-white/15 mx-1 flex-shrink-0"></div>
                            {MONTH_SHORT_NAMES.map((mShort, mIdx) => {
                                const mData = store[activeYear]?.[mIdx];
                                const monthImg = mData?.monthImage;
                                if (monthImg) {
                                    return (
                                        <button key={mIdx} onClick={() => scrollToMonth(mIdx)} className="p-0.5 hover:scale-115 hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0 group cursor-pointer focus:outline-none" title={`Zu ${MONTH_NAMES[mIdx]} springen`}>
                                            <MonthNavImage src={resolveMediaUrl(monthImg)} alt={MONTH_NAMES[mIdx]} />
                                        </button>
                                    );
                                }
                                return (
                                    <button key={mIdx} onClick={() => scrollToMonth(mIdx)} className="px-3 py-1.5 text-xs font-['Outfit'] font-black tracking-wider text-gray-300 hover:text-white liquid-glass-btn rounded-xl whitespace-nowrap flex items-center justify-center cursor-pointer" title={`Zu ${MONTH_NAMES[mIdx]} springen`}>
                                        <span>{mShort}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Rechts: Manager, View-Tabs & Aktionen */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                            {/* Schnellauswahl-Icons */}
                            <div className="flex items-center gap-1.5">
                                {isAdminJohn && (
                                    <button
                                        onClick={() => setShowHistoryModal(true)}
                                        className="relative w-9 h-9 rounded-2xl liquid-glass-btn flex items-center justify-center text-sm text-amber-200 hover:text-white cursor-pointer"
                                        title={tabiPresence?.isOnline && (Date.now() - (tabiPresence.lastSeen || 0) < 65000) ? "Tabi ist gerade online! (Verlauf öffnen)" : "Verlauf & Anwesenheit (Admin)"}
                                    >
                                        <span>📜</span>
                                        {tabiPresence?.isOnline && (Date.now() - (tabiPresence.lastSeen || 0) < 65000) && (
                                            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#0e101a] shadow-[0_0_8px_#34d399] animate-pulse"></span>
                                        )}
                                    </button>
                                )}
                                <button onClick={() => setShowCityManager(true)} className="w-9 h-9 rounded-2xl liquid-glass-btn flex items-center justify-center text-sm text-purple-200 hover:text-white cursor-pointer" title="Städte & Flaggen verwalten">🏙️</button>
                                <button onClick={() => setShowCompanyManager(true)} className="w-9 h-9 rounded-2xl liquid-glass-btn flex items-center justify-center text-sm text-purple-200 hover:text-white cursor-pointer" title="Firmen & Logos verwalten">🏢</button>
                                {viewMode === 'fahrplan' && (
                                    <button onClick={() => { setIsDecoMode(!isDecoMode); if (isMultiSelectMode) { setIsMultiSelectMode(false); setMultiSelectedDates([]); } }} className={`w-9 h-9 rounded-2xl flex items-center justify-center text-sm transition-all cursor-pointer ${isDecoMode ? 'nav-tab-active scale-105' : 'liquid-glass-btn text-gray-300'}`} title={isDecoMode ? "Deco-Modus deaktivieren" : "Deco-Modus aktivieren"}>🎨</button>
                                )}
                            </div>

                            <div className="h-6 w-[1px] bg-white/15 mx-0.5 hidden sm:block"></div>

                            {/* View-Switcher als eingelassene Segmented Control */}
                            <div className="nav-segmented-shell flex items-center gap-1 p-1 rounded-2xl">
                                <button onClick={() => switchViewMode('fahrplan')} className={`text-xs font-['Outfit'] px-3.5 py-1.5 rounded-xl font-extrabold tracking-wide transition-all cursor-pointer ${viewMode === 'fahrplan' ? 'nav-tab-active' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}>Fahrten</button>
                                <button onClick={() => switchViewMode('stunden')} className={`text-xs font-['Outfit'] px-3.5 py-1.5 rounded-xl font-extrabold tracking-wide transition-all cursor-pointer ${viewMode === 'stunden' ? 'nav-tab-active' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}>Stunden</button>
                                <button onClick={() => switchViewMode('jahresplaner')} className={`text-xs font-['Outfit'] px-3.5 py-1.5 rounded-xl font-extrabold tracking-wide transition-all cursor-pointer ${viewMode === 'jahresplaner' ? 'nav-tab-active' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}>Planer</button>
                                <button onClick={() => switchViewMode('infos')} className={`text-xs font-['Outfit'] px-3.5 py-1.5 rounded-xl font-extrabold tracking-wide transition-all cursor-pointer ${viewMode === 'infos' ? 'nav-tab-active' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}>Infos</button>
                            </div>

                            {/* Heute-Button */}
                            {activeYear === new Date().getFullYear() && (
                                <button onClick={handleJumpToToday} className="liquid-glass-btn rounded-2xl text-xs font-['Outfit'] px-3.5 py-2 font-black text-purple-100 hover:text-white flex items-center gap-1.5 cursor-pointer shadow-sm" title="Zum heutigen Tag springen">
                                    <span className="text-amber-300">📍</span> Heute
                                </button>
                            )}

                            <div className="h-6 w-[1px] bg-white/15 mx-0.5 hidden sm:block"></div>

                            {/* Externe Links & Utility */}
                            <div className="flex items-center gap-1.5">
                                <button onClick={() => window.open('https://hub.truckyapp.com/jobs', '_blank')} className="w-9 h-9 rounded-2xl liquid-glass-btn p-1.5 flex items-center justify-center cursor-pointer" title="Trucky Hub Jobs">
                                    <img src="https://play-lh.googleusercontent.com/B-KXtNHqJD0HMzCazJvfGFXpca2ObP3F-zQByurJmEojSw5f06EVnBWdj5VXKzCUpdY-P_Byj4VijoN6CrRwRg" alt="Trucky" className="w-full h-full object-contain rounded-xl" />
                                </button>
                                <button onClick={() => setShowRadio(!showRadio)} className={`w-9 h-9 rounded-2xl flex items-center justify-center text-sm transition-all cursor-pointer ${showRadio ? 'nav-tab-active scale-105' : 'liquid-glass-btn text-gray-200 hover:text-white'}`} title="Radio hören">
                                    <i className="fas fa-radio"></i>
                                </button>
                                <button onClick={handleLogout} className="w-9 h-9 rounded-2xl liquid-glass-btn flex items-center justify-center text-xs font-bold text-rose-300 hover:text-white cursor-pointer hover:!border-rose-400/50" title={`Abmelden (${currentUser.email})`}>
                                    <i className="fas fa-sign-out-alt"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="h-20 w-full shrink-0 pointer-events-none"></div>

                    {isDecoMode && viewMode === 'fahrplan' && (
                        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[999990] flex items-center gap-2 liquid-glass-card p-1.5 px-4 rounded-full border border-purple-500/50 shadow-2xl backdrop-blur-xl animate-popupScaleIn">
                            <div className="flex items-center gap-1 liquid-glass-inner p-0.5 rounded-full border border-purple-500/30">
                                <button onClick={handleUndo} disabled={undoStack.length === 0} className={`px-3 py-1 text-xs rounded-full font-bold transition-all flex items-center gap-1 ${undoStack.length > 0 ? 'bg-purple-900/60 text-purple-200 hover:bg-purple-700/80 hover:text-white cursor-pointer' : 'opacity-30 text-gray-500 cursor-not-allowed'}`}>↶ <span className="hidden sm:inline">Rückgängig</span></button>
                                <button onClick={handleRedo} disabled={redoStack.length === 0} className={`px-3 py-1 text-xs rounded-full font-bold transition-all flex items-center gap-1 ${redoStack.length > 0 ? 'bg-purple-900/60 text-purple-200 hover:bg-purple-700/80 hover:text-white cursor-pointer' : 'opacity-30 text-gray-500 cursor-not-allowed'}`}>↷ <span className="hidden sm:inline">Wiederherstellen</span></button>
                            </div>
                            <button onClick={toggleMultiSelectMode} className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all border cursor-pointer ${isMultiSelectMode ? 'bg-emerald-600 text-white border-emerald-400' : 'liquid-glass-btn text-gray-300'}`} title={isMultiSelectMode ? "Multi-Auswahl beenden" : "Mehrere Tage auf einmal bearbeiten"}>☑️ Multi</button>
<button onClick={() => setSnapToLine(!snapToLine)} className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all border cursor-pointer ${snapToLine ? 'bg-purple-600 text-white border-purple-400' : 'liquid-glass-btn text-gray-300'}`}>📏 10px Raster: {snapToLine ? 'AN' : 'AUS'}</button>
                            <button onClick={toggleMergeMode} className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all border cursor-pointer ${isMergeMode ? 'bg-emerald-600 text-white border-emerald-400' : 'liquid-glass-btn text-gray-300'}`} title="Mehrere Sticker auswählen und zu einem verbinden">🔗 Merge</button>
                            <button onClick={() => { setGalleryTarget('sticker'); setGallerySearch(''); setShowGalleryModal(true); }} className="bg-gradient-to-r from-[#0e7490] to-[#155e75] hover:from-[#0891b2] hover:to-[#0e7490] text-white text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1 font-bold transition-all shadow border border-[#22d3ee] cursor-pointer" title="Bilder aus Galerie einfügen"><span>🖼️</span> Galerie</button>
                        </div>
                    )}

                    {isMergeMode && viewMode === 'fahrplan' && isDecoMode && (
                        <div className="fixed top-32 left-1/2 -translate-x-1/2 z-[999991] flex items-center gap-2 liquid-glass-card p-2 px-4 rounded-full border border-emerald-500/70 shadow-2xl backdrop-blur-xl">
                            <span className="text-xs text-emerald-300 font-bold">{mergeIds.length < 2 ? 'Sticker anklicken (mind. 2)' : <><span className="text-white">{mergeIds.length}</span> gewählt</>}</span>
                            <button disabled={mergeIds.length < 2} onClick={() => mergeSelectedStickers('horizontal')} className={`px-3 py-1 text-xs rounded-full font-bold border transition-all ${mergeIds.length >= 2 ? 'bg-cyan-700 hover:bg-cyan-600 text-white border-cyan-400 cursor-pointer' : 'opacity-30 text-gray-400 border-white/10 cursor-not-allowed'}`}>↔ Nebeneinander</button>
                            <button disabled={mergeIds.length < 2} onClick={() => mergeSelectedStickers('vertical')} className={`px-3 py-1 text-xs rounded-full font-bold border transition-all ${mergeIds.length >= 2 ? 'bg-cyan-700 hover:bg-cyan-600 text-white border-cyan-400 cursor-pointer' : 'opacity-30 text-gray-400 border-white/10 cursor-not-allowed'}`}>↕ Untereinander</button>
                            {mergeIds.length > 0 && <button onClick={() => setMergeIds([])} className="px-3 py-1 text-xs rounded-full font-bold text-gray-300 hover:text-white border border-white/10 cursor-pointer">Leeren</button>}
                            <button onClick={toggleMergeMode} className="px-3 py-1 text-xs rounded-full font-bold text-gray-300 hover:text-white border border-white/10 cursor-pointer">Abbrechen</button>
                        </div>
                    )}

                    {isMultiSelectMode && viewMode === 'fahrplan' && isDecoMode && (
                        <div className="fixed top-32 left-1/2 -translate-x-1/2 z-[999991] flex items-center gap-2 liquid-glass-card p-2 px-4 rounded-full border border-emerald-500/70 shadow-2xl backdrop-blur-xl animate-popupScaleIn">
                            <span className="text-xs text-emerald-300 font-bold"><span className="text-white">{multiSelectedDates.length}</span> gewählt</span>
                            <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-full border border-white/10">
                                <button onClick={() => setMultiSelectType('FREI')} className={`px-3 py-1 text-xs rounded-full font-bold transition-all ${multiSelectType === 'FREI' ? 'bg-purple-600 text-white' : 'text-gray-300'}`}>FREI</button>
                                <button onClick={() => setMultiSelectType('X')} className={`px-3 py-1 text-xs rounded-full font-bold transition-all ${multiSelectType === 'X' ? 'bg-amber-600 text-white' : 'text-gray-300'}`}>X</button>
                                <button onClick={() => setMultiSelectType('FAHRT')} className={`px-3 py-1 text-xs rounded-full font-bold transition-all ${multiSelectType === 'FAHRT' ? 'bg-indigo-600 text-white' : 'text-gray-300'}`}>Fahrt</button>
                            </div>
                            <button onClick={applyMultiSelect} disabled={multiSelectedDates.length === 0} className={`px-3 py-1 text-xs rounded-full font-bold border transition-all ${multiSelectedDates.length > 0 ? 'bg-emerald-600 text-white border-emerald-400 hover:bg-emerald-500' : 'bg-gray-800 text-gray-500 border-white/10 cursor-not-allowed'}`}>✓ Anwenden</button>
                            <button onClick={() => { setIsMultiSelectMode(false); setMultiSelectedDates([]); }} className="px-3 py-1 text-xs rounded-full font-bold bg-red-900/80 hover:bg-red-700 text-white">Abbrechen</button>
                        </div>
                    )}
                </>
            )}

            {!activeYear && (
                <div className="fixed inset-0 main-menu-bg z-50 flex flex-col justify-between p-5 sm:p-8 overflow-y-auto select-none">
                    {/* Oberer Hero-Bereich */}
                    <div className="flex flex-col items-center justify-center pt-2 sm:pt-4 relative">
                        <div className="absolute top-6 w-72 h-28 bg-purple-600/30 blur-3xl rounded-full pointer-events-none"></div>
                        <img
                            src="https://cdn.pressebox.de/a/072048efbed37f65/attachments/1618014.attachment/filename/Euro_Truck_Simulator_2_Logo.png"
                            className="relative z-10 max-h-20 sm:max-h-24 object-contain drop-shadow-[0_12px_28px_rgba(147,51,234,0.85)] transition-transform hover:scale-105 duration-300 mb-3"
                            alt="ETS2 Logo"
                        />
                        <h1 className="relative z-10 text-4xl sm:text-6xl font-black tracking-[0.16em] uppercase text-white font-['Outfit'] drop-shadow-[0_6px_25px_rgba(0,0,0,0.9)] text-center leading-tight">
                            FAHRPLAN <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d8b4fe] via-[#f0abfc] to-[#f472b6]">GRUMPANY</span>
                        </h1>
                        <div className="relative z-10 mt-2.5 px-4 py-1 rounded-full bg-white/[0.08] border border-white/20 backdrop-blur-md text-[11px] sm:text-xs font-['Outfit'] font-bold tracking-[0.2em] uppercase text-purple-200/90 shadow-lg">
                            Jahr auswählen & Touren planen
                        </div>
                    </div>

                    {/* Mittlerer Jahres-Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 sm:gap-6 max-w-5xl mx-auto w-full my-auto py-6 px-1">
                        {yearList.map(y => {
                            const yImg = yearImages[y];
                            const isCurrentYear = y === new Date().getFullYear();
                            return (
                                <button
                                    key={y}
                                    onClick={() => setActiveYear(y)}
                                    className="main-menu-year-card p-5 rounded-[28px] group flex flex-col items-center justify-center h-44 cursor-pointer"
                                >
                                    {isCurrentYear && (
                                        <span className="absolute top-3 left-3.5 px-2.5 py-0.5 rounded-full text-[9px] font-['Outfit'] font-black uppercase tracking-widest bg-gradient-to-r from-purple-500/80 to-pink-500/80 text-white border border-white/40 shadow-md z-20">
                                            Aktuell
                                        </span>
                                    )}
                                    {yImg ? (
                                        <img src={resolveMediaUrl(yImg)} alt={`${y}`} className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)] group-hover:scale-105 transition-transform duration-300" />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-purple-300 group-hover:text-white group-hover:bg-purple-500/30 transition-all shadow-inner">
                                                <i className="fas fa-calendar-alt text-xl"></i>
                                            </div>
                                            <span className="text-4xl font-black text-white font-['Outfit'] tracking-wider drop-shadow">{y}</span>
                                        </div>
                                    )}
                                    <div className="absolute bottom-2.5 inset-x-3.5 flex items-center justify-between text-[11px] font-['Outfit'] font-bold text-white/50 group-hover:text-purple-200 transition-colors">
                                        <span>{y}</span>
                                        <span className="opacity-0 group-hover:opacity-100 transform translate-x-1 group-hover:translate-x-0 transition-all">Öffnen ➔</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Unteres schwebendes Liquid-Glass Dock */}
                    <div className="w-full max-w-4xl mx-auto z-50 pt-2">
                        <div className="main-menu-dock rounded-[24px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 relative overflow-hidden">
                            <div className="absolute inset-x-12 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/75 to-transparent pointer-events-none"></div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setShowInfoBoard(true)} className="px-4 py-2 rounded-2xl bg-white/[0.08] hover:bg-purple-500/30 border border-white/20 hover:border-purple-300/70 text-xs sm:text-sm font-['Outfit'] font-extrabold text-white flex items-center gap-2 transition-all cursor-pointer shadow-sm">
                                    <span>ℹ️</span> Infos & Flotte
                                </button>
                                <button onClick={() => { localStorage.removeItem("grumpany_app_version"); window.location.reload(true); }} className="px-4 py-2 rounded-2xl bg-white/[0.08] hover:bg-emerald-500/25 border border-white/20 hover:border-emerald-300/60 text-xs sm:text-sm font-['Outfit'] font-extrabold text-emerald-200 hover:text-white flex items-center gap-2 transition-all cursor-pointer shadow-sm" title="Seite neu laden (Cache leeren)">
                                    <span>🔄</span> Aktualisieren
                                </button>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <button onClick={() => setActiveModal('addYear')} className="px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-600/80 to-pink-600/80 hover:from-purple-500 hover:to-pink-500 border border-white/40 text-xs sm:text-sm font-['Outfit'] font-extrabold text-white flex items-center gap-1.5 shadow-[0_4px_16px_rgba(168,85,247,0.45)] hover:scale-[1.03] transition-all cursor-pointer" title="Neues Jahr hinzufügen">
                                    <span className="text-base leading-none">+</span> Jahr
                                </button>
                                <div className="h-6 w-[1px] bg-white/15"></div>
                                <button onClick={handleLogout} className="px-3.5 py-2 rounded-2xl bg-white/[0.07] hover:bg-rose-500/30 border border-white/15 hover:border-rose-400/60 text-xs font-['Outfit'] font-extrabold text-rose-200 hover:text-white transition-all cursor-pointer flex items-center gap-1.5" title="Abmelden">
                                    <i className="fas fa-sign-out-alt"></i> Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showInfoBoard && (
                <div className="fixed inset-0 bg-[#07080b] z-[9999999] overflow-y-auto p-4 sm:p-8 flex flex-col animate-fade-in-soft">
                    <div className="max-w-6xl w-full mx-auto space-y-6 flex-grow flex flex-col">
                        <div className="flex justify-between items-center border-b border-white/10 pb-4">
                            <div className="flex items-center gap-3">
                                <button onClick={() => setShowInfoBoard(false)} className="liquid-glass-btn px-4 py-2 text-xs font-bold flex items-center gap-2 text-gray-200 cursor-pointer"><i className="fas fa-arrow-left text-purple-300"></i> Zurück zum Menü</button>
                                <h2 className="text-2xl font-black text-white font-['Outfit'] uppercase">Pinnwand – Infos & Flotte</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => { const updated = [...infoBoardBlocks, { id: 'txt_' + Date.now(), type: 'text', content: '' }]; setInfoBoardBlocks(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/infoBoardBlocks").set(updated).catch(err => console.error(err)); }} className="btn-pop-purple text-xs px-3.5 py-1.5 font-bold cursor-pointer">+ Textblock</button>
                                <button onClick={() => { const url = prompt("Bild- oder GIF-URL eingeben (oder /Bilder/datei.gif):"); if (url) { const updated = [...infoBoardBlocks, { id: 'img_' + Date.now(), type: 'image', content: url }]; setInfoBoardBlocks(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/infoBoardBlocks").set(updated).catch(err => console.error(err)); } }} className="btn-pop-purple text-xs px-3.5 py-1.5 font-bold cursor-pointer">+ Bild / GIF</button>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
                            {infoBoardBlocks.map((block, idx) => (
                                <div key={block.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', idx)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10); if (isNaN(fromIdx) || fromIdx === idx) return; const updated = [...infoBoardBlocks]; const [movedItem] = updated.splice(fromIdx, 1); updated.splice(idx, 0, movedItem); setInfoBoardBlocks(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/infoBoardBlocks").set(updated).catch(err => console.error(err)); }} className="liquid-glass-card p-4 rounded-3xl border border-white/10 relative group flex flex-col justify-between shadow-2xl cursor-grab active:cursor-grabbing animate-scale-in-soft">
                                    <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                                        <button disabled={idx === 0} onClick={() => { if (idx === 0) return; const updated = [...infoBoardBlocks]; const temp = updated[idx]; updated[idx] = updated[idx - 1]; updated[idx - 1] = temp; setInfoBoardBlocks(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/infoBoardBlocks").set(updated).catch(err => console.error(err)); }} className="w-7 h-7 bg-black/80 hover:bg-purple-700 text-white rounded-full flex items-center justify-center text-xs font-bold cursor-pointer disabled:opacity-30" title="Nach oben">▲</button>
                                        <button disabled={idx === infoBoardBlocks.length - 1} onClick={() => { if (idx === infoBoardBlocks.length - 1) return; const updated = [...infoBoardBlocks]; const temp = updated[idx]; updated[idx] = updated[idx + 1]; updated[idx + 1] = temp; setInfoBoardBlocks(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/infoBoardBlocks").set(updated).catch(err => console.error(err)); }} className="w-7 h-7 bg-black/80 hover:bg-purple-700 text-white rounded-full flex items-center justify-center text-xs font-bold cursor-pointer disabled:opacity-30" title="Nach unten">▼</button>
                                        <button onClick={() => { const updated = infoBoardBlocks.filter((_, i) => i !== idx); setInfoBoardBlocks(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/infoBoardBlocks").set(updated).catch(err => console.error(err)); }} className="w-7 h-7 bg-red-900/80 hover:bg-red-700 text-white rounded-full flex items-center justify-center text-xs font-bold cursor-pointer ml-1" title="Löschen">✕</button>
                                    </div>
                                    {block.type === 'text' ? (<textarea rows="8" value={block.content} onChange={(e) => { const updated = infoBoardBlocks.map((b, i) => i === idx ? { ...b, content: e.target.value } : b); setInfoBoardBlocks(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/infoBoardBlocks").set(updated).catch(err => console.error(err)); }} placeholder="Hier Text, Regeln oder Notizen schreiben..." className="w-full h-full p-3 bg-transparent text-white text-sm outline-none resize-none font-sans" />) : (<div className="w-full h-full flex items-center justify-center p-2 min-h-[220px]"><img src={resolveMediaUrl(block.content)} alt="Pinnwand" className="max-h-80 w-auto object-contain rounded-2xl drop-shadow-xl" /></div>)}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <div className="p-2 sm:p-6 flex flex-col justify-between flex-grow">
                {activeYear && viewMode === 'fahrplan' && (
                    <div id="stickersLayer">
                        {currentYearStickers
                            .filter(stk => !stk.visibleYears || stk.visibleYears.includes(activeYear))
                            .sort((a, b) => (a.zIndex ?? 45) - (b.zIndex ?? 45))
                            .map(stk => (
                                <DraggableSticker
                                    key={stk.id}
                                    data={stk}
                                    isDecoMode={isDecoMode}
                                    isSelected={isMergeMode ? mergeIds.includes(stk.id) : selectedStickerId === stk.id}
                                    mergeIndex={isMergeMode ? mergeIds.indexOf(stk.id) + 1 : 0}
                                    snapToLine={snapToLine}
                                    onUpdatePosition={updateStickerPos}
                                    onSelect={selectSticker}
                                />
                            ))}
                    </div>
                )}

                {isDecoMode && selectedStickerId && (() => {
                    const stk = currentYearStickers.find(s => s.id === selectedStickerId);
                    if (!stk) return null;
                    return (
                        <StickerEditorPanel
                            sticker={stk}
                            yearList={yearList}
                            activeYear={activeYear}
                            onClose={closeStickerPanel}
                            onUpdate={(patch) => updateStickerFields(stk.id, patch)}
                            onDuplicate={() => { duplicateSticker(stk.id); closeStickerPanel(); }}
                            onDelete={() => { deleteSticker(stk.id); closeStickerPanel(); }}
                            onOpenCrop={() => setCropTargetId(stk.id)}
                        />
                    );
                })()}

                {cropTargetId && (() => {
                    const stk = currentYearStickers.find(s => s.id === cropTargetId);
                    if (!stk) return null;
                    return (
                        <CropModal
                            sticker={stk}
                            onClose={() => setCropTargetId(null)}
                            onSave={(cropBox) => { updateStickerFields(stk.id, { crop: cropBox }); setCropTargetId(null); }}
                        />
                    );
                })()}

                {activeYear && (
                    <div className="w-full mb-8 mt-2 h-60 min-h-[240px] max-h-[240px] flex items-center justify-center relative overflow-hidden animate-fade-in-soft">
                        {yearImages[activeYear] ? (
                            <div className={`w-full h-full flex justify-center items-center overflow-hidden rounded-3xl ${isDecoMode ? 'cursor-pointer group' : ''}`} onClick={() => { if (isDecoMode) setActiveModal('yearImageModal'); }}>
                                <img src={resolveMediaUrl(yearImages[activeYear])} alt={`${activeYear}`} className="h-full w-auto object-contain" />
                                {isDecoMode && (<span className="absolute bg-black/70 text-white font-bold text-sm px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">Jahresbild für {activeYear} ändern (Deco aktiv)</span>)}
                            </div>
                        ) : (
                            <div className={`text-center flex flex-col items-center justify-center h-full ${isDecoMode ? 'cursor-pointer group' : ''}`} onClick={() => { if (isDecoMode) setActiveModal('yearImageModal'); }}>
                                <h1 className="text-7xl sm:text-9xl font-black font-['Limelight'] tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-300 to-indigo-400 uppercase select-none">{activeYear}</h1>
                            </div>
                        )}
                    </div>
                )}

                {activeYear && viewMode === 'fahrplan' && (
                    <main className={`w-full space-y-12 flex-grow pb-8 relative z-10 view-fade-wrapper ${isViewFadingOut ? 'is-fading-out' : 'is-fading-in'}`}>
                        {(store[activeYear] || []).map((month, mIdx) => (
                            <div key={mIdx} id={`month-sec-${mIdx}`} className="space-y-6 scroll-mt-24 relative p-4 rounded-3xl border border-[#232834]/80 overflow-hidden animate-fade-in-soft">
                                {mIdx === 11 && (
                                    <div className="december-snow-layer" aria-hidden="true">
                                        {[...Array(130)].map((_, i) => {
                                            const isForeground = i % 7 === 0;
                                            const isMidground = i % 3 === 0;
                                            const size = isForeground ? 7.5 : isMidground ? 4.5 : 2.5;
                                            const left = (i * 0.78 + (i % 11) * 1.1) % 99.5;
                                            const duration = isForeground ? 5 + (i % 5) * 0.8 : isMidground ? 7 + (i % 7) * 0.9 : 10 + (i % 9) * 1.1;
                                            const delay = -((i * 0.6) % duration);
                                            const opacity = isForeground ? 0.95 : isMidground ? 0.75 : 0.45;
                                            const animName = i % 2 === 0 ? 'snowfall-left' : 'snowfall-right';
                                            return (
                                                <span
                                                    key={i}
                                                    className={`snow-flake ${isForeground ? 'glow' : ''}`}
                                                    style={{
                                                        left: `${left}%`,
                                                        width: `${size}px`,
                                                        height: `${size}px`,
                                                        opacity,
                                                        animationName: animName,
                                                        animationDuration: `${duration}s`,
                                                        animationDelay: `${delay}s`
                                                    }}
                                                />
                                            );
                                        })}
                                    </div>
                                )}
                                {month.monthBgImage && (<div className="absolute inset-0 pointer-events-none z-0 bg-center bg-cover bg-no-repeat opacity-25 month-bg-fade transition-all w-full h-full" style={{ backgroundImage: `url(${resolveMediaUrl(month.monthBgImage)})` }} />)}

                                <div className="border-b-2 border-[#232834] pb-6 pt-4 text-center flex flex-col items-center justify-center relative z-10">
                                    {month.monthImage ? (
                                        <div className={`w-full flex justify-center ${isDecoMode ? 'cursor-pointer group' : ''}`} onClick={() => { if (isDecoMode) { setSelectedMonthIdxForImage(mIdx); setActiveModal('monthImage'); } }}>
                                            <div className="month-image-fixed-container relative">
                                                <img src={resolveMediaUrl(month.monthImage)} alt={month.monthName} />
                                                {isDecoMode && (<span className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-sm font-bold text-white transition-opacity">Bild & Hintergrund ändern (Deco aktiv)</span>)}
                                            </div>
                                        </div>
                                    ) : (
                                        <div onClick={() => { if (isDecoMode) { setSelectedMonthIdxForImage(mIdx); setActiveModal('monthImage'); } }} className={isDecoMode ? 'cursor-pointer' : 'cursor-default'}>
                                            <h2 className="text-4xl sm:text-5xl font-black font-['Limelight'] text-white uppercase tracking-wider drop-shadow-lg">{month.monthName} {activeYear}</h2>
                                        </div>
                                    )}
                                </div>

                                <div className="relative z-10 space-y-3">
                                    {month.weeks.map((week, wIdx) => {
                                        const driverLeft = week.driverLeft || 'X';
                                        const driverRight = week.driverRight || 'X';
                                        const driverLeftFont = getDriverFontClass(driverLeft);
                                        const driverRightFont = getDriverFontClass(driverRight);
                                        let activeWeekFont = "font-jost";
                                        if (driverLeft !== "X") activeWeekFont = driverLeftFont;
                                        else if (driverRight !== "X") activeWeekFont = driverRightFont;
                                        const isLeftDisabled = week.days?.every(d => d.isOtherMonth);
                                        const isRightDisabled = week.days?.every(d => d.isOtherMonth);
                                        const monthTopBanners = filterBannersForMonth(week.topBanners, week.days, mIdx);
                                        const monthBottomBanners = filterBannersForMonth(week.bottomBanners, week.days, mIdx);
                                        const showTopBanners = monthTopBanners.length > 0;
                                        const showBottomBanners = monthBottomBanners.length > 0;
                                        const isHalloweenWeek = week.days?.some(d => d.fullDate?.endsWith('-10-31'));

                                        return (
                                            <div key={wIdx} className="w-full grid gap-2 items-stretch rounded-2xl px-3 py-2 bg-gradient-to-br from-white/[0.13] via-white/[0.06] to-black/45 border border-white/25 shadow-[0_12px_32px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.32)]" style={{ gridTemplateColumns: "30px repeat(7, minmax(0, 1fr)) 30px", gridTemplateRows: "auto auto auto" }}>
                                                <div style={{ gridColumn: 1, gridRow: '1 / 4' }} className="flex flex-col h-full">
                                                    <div className={`!h-full !max-h-none relative flex flex-col items-center justify-center pt-7 pb-2 rounded-xl side-bar-vertical font-['Outfit'] ${isLeftDisabled ? 'bg-transparent border-transparent text-transparent pointer-events-none select-none' : 'side-bar-vertical-active bg-[#0d0f18]/90 hover:bg-[#161928] border border-white/25 shadow-[0_6px_18px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.25)] text-white'}`}
                                                        onClick={() => {
                                                            if (isLeftDisabled) return;
                                                            const currentDrv = driverLeft || 'OFFEN';
                                                            const nextIdx = (DRIVER_OPTIONS.indexOf(currentDrv) + 1) % DRIVER_OPTIONS.length;
                                                            const nextDriver = DRIVER_OPTIONS[nextIdx];
                                                            const newStore = JSON.parse(JSON.stringify(store));
                                                            const targetW = newStore[activeYear]?.[mIdx]?.weeks?.[wIdx];
                                                            if (targetW) { targetW.driverLeft = nextDriver; setStore(newStore); saveSingleMonthField(activeYear, mIdx, 'weeks', newStore[activeYear][mIdx].weeks); logActivity('Fahrer geändert (Links)', `KW ${week.kwNumber}: ${nextDriver}`); }
                                                        }}>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); openAddBannerModal(mIdx, wIdx); }}
                                                            className="absolute top-1.5 left-1/2 -translate-x-1/2 font-jost text-gray-200 hover:text-[#a855f7] font-black text-[11px] transition-all liquid-glass-btn rounded-lg w-[24px] h-6 flex items-center justify-center shadow-md cursor-pointer leading-none z-10"
                                                            title="Banner hinzufügen"
                                                        >
                                                            {week.kwNumber}
                                                        </button>
                                                        {!isLeftDisabled && (
                                                            <div className="flex-1 flex flex-col items-center justify-center gap-2 w-full">
                                                                {driverLeft.split('').map((c,i) => (
                                                                    <span key={i} className="block text-center font-black text-base leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{c}</span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {showTopBanners ? (
                                                    monthTopBanners.map((b) => {
                                                        const baseCol = b.color || '#4c1d95';
                                                        const isLightText = (b.textColor || '#ffffff').toLowerCase() === '#ffffff';
                                                        return (
                                                            <div key={b.id} className={`banner-item px-3 py-1 text-center flex items-center justify-center cursor-pointer ${b.fontClass || 'font-[\'Outfit\']'} ${b.isBold !== false ? 'font-black' : 'font-normal'}`}
                                                                style={{
                                                                    gridColumn: `${(b.startDayIdx !== undefined ? b.startDayIdx : 0) + 2} / ${(b.endDayIdx !== undefined ? b.endDayIdx : 6) + 3}`,
                                                                    gridRow: 1,
                                                                    background: `linear-gradient(135deg, ${shadeColor(baseCol, 15)} 0%, ${baseCol} 55%, ${shadeColor(baseCol, -28)} 100%)`,
                                                                    color: b.textColor || '#ffffff',
                                                                    textShadow: isLightText ? '0 1px 4px rgba(0,0,0,0.65)' : '0 1px 0 rgba(255,255,255,0.45)'
                                                                }}
                                                                onClick={() => openEditBannerModal(mIdx, wIdx, b.id, 'top')}>
                                                                <span className={`relative z-10 w-full block text-center px-1 line-clamp-2 overflow-hidden ${getBannerSizeClassBySpan(b.startDayIdx, b.endDayIdx)}`}>{b.text}</span>
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="banner-spacer" style={{ gridColumn: '2 / 9', gridRow: 1 }}></div>
                                                )}

                                                    {Array.isArray(week.days) && week.days.map((day, dIdx) => {
                                                        if (!day) return <div key={dIdx} style={{ gridColumn: dIdx + 2, gridRow: 2 }}></div>;
                                                        
                                                        const isTrulyOtherMonth = day.isOtherMonth && day.monthIdx !== mIdx;

                                                        if (isTrulyOtherMonth) {
                                                            return (<div key={dIdx} className="day-card-container day-card-other-month pointer-events-none select-none opacity-0" style={{ gridColumn: dIdx + 2, gridRow: 2 }}><div className="day-block-top bg-transparent border-transparent !shadow-none p-2 flex flex-col items-center justify-center"></div><div className="day-block-bottom bg-transparent border-transparent !shadow-none"></div></div>);
                                                        }

                                                        const isValentine = day.fullDate?.endsWith('-02-14');
                                                        const isHalloween31 = day.fullDate?.endsWith('-10-31');
                                                        const isOctober = day.fullDate?.includes('-10-');
                                                        const isDecember = day.fullDate?.includes('-12-');
                                                        const isSilvester31 = day.fullDate?.endsWith('-12-31');
                                                        const isChristmas24 = day.fullDate?.endsWith('-12-24');
                                                        const isPokiBirthday = day.fullDate?.endsWith('-09-26');
                                                        const isTabiBirthday = day.fullDate?.endsWith('-07-16');
                                                        const isBirthday = isPokiBirthday || isTabiBirthday;
                                                        const isToday = day.fullDate === todayIso;
                                                        const isCurrentlySaved = recentlySaved === day.fullDate;
                                                        const isFriday13 = isFridayThe13th(day.fullDate);
                                                        const isEtsAnniv = isEtsAnniversary(day.fullDate);
                                                        const isMultiSel = isMultiSelectMode && multiSelectedDates.includes(day.fullDate);

                                                        let dayFontClass = day.customFont || activeWeekFont;
                                                        if (isDecember) {
                                                            if (day.dayNum >= 1 && day.dayNum <= 26) dayFontClass = "font-['Mountains_of_Christmas']";
                                                            else if (day.dayNum >= 27 && day.dayNum <= 31) dayFontClass = "font-['Patrick_Hand']";
                                                        } else if (isOctober) {
                                                            dayFontClass = "font-['Metal_Mania']";
                                                        } else if (isBirthday) {
                                                            dayFontClass = "font-['Luckiest_Guy']";
                                                        } else if (isValentine) {
                                                            dayFontClass = "font-['Cause'] font-bold";
                                                        }

                                                        let customBgClass = `bg-day-${dIdx}`;
                                                        let inlineStyleTop = {};
                                                        let inlineStyleBottom = {};
                                                        let textCustomColorStyle = getTextColorStyle(day, isOctober, isBirthday, isValentine, isSilvester31);

                                                        if (isChristmas24) {
                                                            inlineStyleTop = { background: 'linear-gradient(145deg, #991b1b 0%, #7f1d1d 100%)', borderColor: '#fbbf24', borderWidth: '2px', boxShadow: 'inset 0 0 20px rgba(251, 191, 36, 0.3)' };
                                                            inlineStyleBottom = { background: 'linear-gradient(145deg, #7f1d1d 0%, #450a0a 100%)', borderColor: '#fbbf24', borderWidth: '2px' };
                                                            customBgClass = '';
                                                        } else if (isSilvester31) {
                                                            inlineStyleTop = { background: 'linear-gradient(145deg, #1e1b4b 0%, #312e81 100%)', borderColor: '#fcd34d', borderWidth: '2px', boxShadow: 'inset 0 0 30px rgba(252, 211, 77, 0.5)' };
                                                            inlineStyleBottom = { background: 'linear-gradient(145deg, #312e81 0%, #1e1b4b 100%)', borderColor: '#fcd34d', borderWidth: '2px' };
                                                            customBgClass = '';
                                                        } else if (isHalloween31) {
                                                            inlineStyleTop = { background: 'linear-gradient(145deg, #ea580c 0%, #c2410c 100%)', borderColor: '#111827', borderWidth: '2px', boxShadow: 'inset 0 0 20px rgba(0,0,0, 0.8)' };
                                                            inlineStyleBottom = { background: 'linear-gradient(145deg, #c2410c 0%, #7c2d12 100%)', borderColor: '#111827', borderWidth: '2px' };
                                                            customBgClass = '';
                                                        } else if (isFriday13) {
                                                            inlineStyleTop = { background: 'linear-gradient(145deg, #3a0a00 0%, #310800 60%, #1c0400 100%)', borderColor: 'rgba(180, 30, 0, 0.6)', borderWidth: '2px' };
                                                            inlineStyleBottom = { background: 'linear-gradient(145deg, #2a0700 0%, #1c0400 100%)', borderColor: 'rgba(180, 30, 0, 0.4)' };
                                                            customBgClass = '';
                                                        } else if (isEtsAnniv) {
                                                            inlineStyleTop = { background: 'linear-gradient(145deg, #1e3a8a 0%, #3730a3 55%, #6d28d9 100%)', borderColor: '#fbbf24', borderWidth: '2px' };
                                                            inlineStyleBottom = { background: 'linear-gradient(145deg, #3730a3 0%, #6d28d9 100%)', borderColor: '#fbbf24', borderWidth: '2px' };
                                                            customBgClass = '';
                                                        } else if (isDecember) {
                                                            const decWeekPatternColor = (wIdx % 2 === 0) ? DEC_ODD_WEEK_COLORS[dIdx] : DEC_EVEN_WEEK_COLORS[dIdx];
                                                            inlineStyleTop = { backgroundColor: decWeekPatternColor };
                                                            inlineStyleBottom = { backgroundColor: decWeekPatternColor };
                                                            customBgClass = '';
                                                        } else if (isBirthday) {
                                                            inlineStyleTop = { background: 'linear-gradient(145deg, #ff4ecd 0%, #a855f7 55%, #6366f1 100%)' };
                                                            inlineStyleBottom = { background: 'linear-gradient(145deg, #a855f7 0%, #6366f1 100%)' };
                                                            customBgClass = '';
                                                        } else if (isValentine) {
                                                            inlineStyleTop = { backgroundColor: '#f8d2ea' };
                                                            inlineStyleBottom = { backgroundColor: '#f8d2ea' };
                                                        } else {
                                                            const baseColors = ['#8a271c', '#e67d20', '#e6af2b', '#559949', '#547fcb', '#7862bc', '#96466e'];
                                                            const base = baseColors[dIdx % 7];
                                                            inlineStyleTop = { background: `linear-gradient(145deg, ${base} 0%, ${shadeColor(base, -30)} 100%)` };
                                                            inlineStyleBottom = { background: `linear-gradient(145deg, ${shadeColor(base, -12)} 0%, ${shadeColor(base, -35)} 100%)` };
                                                            customBgClass = '';
                                                        }

                                                        if (isHalloweenWeek && !isHalloween31 && !isBirthday && !isOctober && !isDecember) {
                                                            const rotatedIdx = dIdx % 3;
                                                            customBgClass = `bg-day-${rotatedIdx}`;
                                                        }

                                                        return (
                                                            <div key={dIdx} id={`day-node-${day.fullDate}`} onClick={() => { saveSingleDayToFirebase(day.fullDate, day); openEditFahrt(mIdx, wIdx, dIdx); }} className={`day-card-container text-white text-center select-none ${dayFontClass} ${day.isFrei ? 'is-frei-card' : ''} ${isToday ? 'is-today-card' : ''} ${isCurrentlySaved ? 'saved-animation' : ''} ${day.isConvoy ? 'is-convoy-card' : ''} ${isFriday13 ? 'is-friday13' : ''} ${isEtsAnniv ? 'is-ets-anniversary' : ''} ${isMultiSel ? 'is-multi-selected' : ''}`} style={{ gridColumn: dIdx + 2, gridRow: 2 }}>
                                                                {isToday && (
                                                                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-30 px-3 py-[1px] rounded-full bg-white text-[#0e101a] text-[8.5px] font-black uppercase tracking-[0.22em] shadow-[0_2px_12px_rgba(255,255,255,0.45)] pointer-events-none">
                                                                        HEUTE
                                                                    </span>
                                                                )}
                                                                <div className={`day-block-top ${day.isFrei && !isDecember ? 'bg-frei-top' : customBgClass} p-1.5 flex flex-col items-center justify-center relative`} style={!day.isFrei || isDecember ? inlineStyleTop : {}}>
                                                                    <div className="absolute left-1.5 top-1.5 flex items-center gap-1 z-20">
                                                                        {isPokiBirthday && <span className="text-base" title="Poki hat Geburtstag!">🎂</span>}
                                                                        {isTabiBirthday && <span className="text-base" title="Tabi hat Geburtstag!">🎂</span>}
                                                                        {isChristmas24 && <span className="text-base" title="Heiligabend!">🎄</span>}
                                                                        {isSilvester31 && <span className="text-base" title="Silvester!">🎆</span>}
                                                                        {isHalloween31 && <span className="text-base" title="Halloween!">🎃</span>}
                                                                        {isValentine && <span className="text-base" title="Valentinstag!">💖</span>}
                                                                        {isFriday13 && <span className="text-base" title="Freitag der 13.!">🔪</span>}
                                                                        {isEtsAnniv && <span className="text-base" title="ETS-Jahrestag (Grumpany-Start 2023)">🚛</span>}
                                                                        {day.dayEmoji && <span className="text-xs bg-black/20 px-1 rounded">{day.dayEmoji}</span>}
                                                                    </div>
                                                                    
                                                                    {day.dayNote && (
                                                                        <div className="absolute left-0 top-0 h-[52px] flex items-center justify-center text-center z-20 pointer-events-none" style={{ width: 'calc(50% - 56px)' }}>
                                                                            <span title={day.dayNote} className="font-extrabold leading-tight line-clamp-3 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" style={{ overflowWrap: 'anywhere', fontSize: (day.dayNote.length <= 4 ? 28 : day.dayNote.length <= 7 ? 22 : day.dayNote.length <= 10 ? 18 : day.dayNote.length <= 15 ? 15 : day.dayNote.length <= 24 ? 12.5 : 11) + 'px', ...(!day.isFrei ? textCustomColorStyle : { color: '#a1a1aa' }) }}>{day.dayNote}</span>
                                                                        </div>
                                                                    )}

                                                                    <div className="-mb-0.5 relative z-20 text-[9.5px] font-extrabold font-['Outfit'] uppercase tracking-[0.26em] opacity-80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)] select-none" style={!day.isFrei ? textCustomColorStyle : { color: '#a1a1aa' }}>
                                                                        {WEEKDAYS[dIdx]}
                                                                    </div>
                                                                    <div className={`custom-date-size font-bold drop-shadow relative z-10 ${isFriday13 ? 'friday13-text' : ''} ${isEtsAnniv ? 'ets-anniversary-text' : ''}`} style={isFriday13 || isEtsAnniv ? {} : (!day.isFrei ? textCustomColorStyle : (isDecember ? { color: '#ffffff', textShadow: '0 2px 4px rgba(0,0,0,0.8)' } : { color: '#888888' }))}>{day.date}</div>
                                                                    
                                                                    <div className="absolute right-1.5 top-1.5 flex items-center gap-1 z-20">{day.dayHeaderImage && (<img src={resolveMediaUrl(day.dayHeaderImage)} alt="Badge" className="h-6 max-w-[45px] object-contain drop-shadow" />)}</div>
                                                                    
                                                                    {day.isFrei ? (
                                                                        <div className="w-full flex items-center justify-center my-auto">
                                                                            <span className={`text-5xl sm:text-6xl font-['Protest_Strike'] font-extrabold tracking-wider drop-shadow-md uppercase ${isDecember ? 'text-white' : 'text-[#777777]'}`} style={isDecember ? { textShadow: '0 2px 6px rgba(0,0,0,0.9)' } : {}}>
                                                                                {day.freiType === 'X' ? 'X' : 'FREI'}
                                                                            </span>
                                                                        </div>
                                                                    ) : day.isDoubleRoute ? (
                                                                        <div className="double-route-block z-10 px-0.5" style={textCustomColorStyle}>
                                                                            <div className="double-route-half">
                                                                                <div className="flex items-center justify-between w-full px-1 gap-0.5">
                                                                                    <div className="flex items-center gap-0.5 truncate flex-1 min-w-0">
                                                                                        {day.route1Badge && (
                                                                                            <img src={resolveMediaUrl(day.route1Badge === 'P' ? badgeImages.badge2 : badgeImages.badge1)} alt={day.route1Badge} className="h-4 max-w-[18px] object-contain drop-shadow flex-shrink-0 mr-0.5" />
                                                                                        )}
                                                                                        <span className="text-xs flex-shrink-0">{day.startFlag || '★'}</span>
                                                                                        <span className={`truncate ${getDynamicDoubleRouteFontSize(day.startCity, day.destCity)}`}>{day.startCity || '☆'}</span>
                                                                                    </div>
                                                                                    <span className="text-[10px] opacity-70 flex-shrink-0">➔</span>
                                                                                    <div className="flex items-center gap-0.5 truncate flex-1 min-w-0 justify-end">
                                                                                        <span className={`truncate text-right ${getDynamicDoubleRouteFontSize(day.startCity, day.destCity)}`}>{day.destCity || '☆'}</span>
                                                                                        <span className="text-xs flex-shrink-0">{day.destFlag || '★'}</span>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            <div className="double-route-divider" />
                                                                            <div className="double-route-half">
                                                                                <div className="flex items-center justify-between w-full px-1 gap-0.5">
                                                                                    <div className="flex items-center gap-0.5 truncate flex-1 min-w-0">
                                                                                        {day.route2Badge && (
                                                                                            <img src={resolveMediaUrl(day.route2Badge === 'P' ? badgeImages.badge2 : badgeImages.badge1)} alt={day.route2Badge} className="h-4 max-w-[18px] object-contain drop-shadow flex-shrink-0 mr-0.5" />
                                                                                        )}
                                                                                        <span className="text-xs flex-shrink-0">{day.startFlag2 || '★'}</span>
                                                                                        <span className={`truncate ${getDynamicDoubleRouteFontSize(day.startCity2, day.destCity2)}`}>{day.startCity2 || '☆'}</span>
                                                                                    </div>
                                                                                    <span className="text-[10px] opacity-70 flex-shrink-0">➔</span>
                                                                                    <div className="flex items-center gap-0.5 truncate flex-1 min-w-0 justify-end">
                                                                                        <span className={`truncate text-right ${getDynamicDoubleRouteFontSize(day.startCity2, day.destCity2)}`}>{day.destCity2 || '☆'}</span>
                                                                                        <span className="text-xs flex-shrink-0">{day.destFlag2 || '★'}</span>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="w-full flex flex-col justify-center items-center flex-1">
                                                                            <div className="w-full grid grid-cols-[auto_1fr_auto] items-center px-1 my-1 z-10 gap-1" style={textCustomColorStyle}>
                                                                                <span className="text-lg leading-none">{day.startFlag || '★'}</span>
                                                                                <span className={`drop-shadow leading-none text-center whitespace-nowrap overflow-hidden ${getCitySizeClass(day.startCity)}`}>{day.startCity || '☆'}</span>
                                                                                <span className="text-lg leading-none">{day.startFlag || '★'}</span>
                                                                            </div>
                                                                            <div className="text-xs font-black leading-none my-0.5 z-10 opacity-80" style={textCustomColorStyle}>⮟</div>
                                                                            <div className="w-full grid grid-cols-[auto_1fr_auto] items-center px-1 my-1 z-10 gap-1" style={textCustomColorStyle}>
                                                                                <span className="text-lg leading-none">{day.destFlag || '★'}</span>
                                                                                <span className={`drop-shadow leading-none text-center whitespace-nowrap overflow-hidden ${getCitySizeClass(day.destCity)}`}>{day.destCity || '☆'}</span>
                                                                                <span className="text-lg leading-none">{day.destFlag || '★'}</span>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                
                                                                <div className={`day-block-bottom ${day.isFrei ? 'bg-frei-bottom-clean' : customBgClass}`} style={day.isFrei ? { background: 'transparent', border: 'none', boxShadow: 'none', outline: 'none', opacity: 0, pointerEvents: 'none' } : inlineStyleBottom} title={!day.isFrei ? `Liefergut: ${day.cargo || '-'}` : ''}>
                                                                    {day.isFrei ? (<div className="h-full flex items-center justify-center w-full bg-transparent"></div>) : day.isDoubleRoute ? (
                                                                        <div className="double-route-block px-1 py-0.5 text-[10px] font-normal" style={textCustomColorStyle}>
                                                                            <div className="double-route-half">
                                                                                <div className="flex items-center justify-center gap-1"><span className="text-sm mr-0.5 opacity-90">◴</span><span>{formatDuration(day.durationHours, day.durationMins)}</span><span className="opacity-60">•</span><span>{day.cargo || '-'}</span></div>
                                                                                <div className="flex items-center justify-center gap-1 opacity-80 text-[9px]"><span>{day.startComp || '◇'}</span> <span>➤</span> <span>{day.destComp || '◇'}</span></div>
                                                                            </div>
                                                                            <div className="double-route-divider" />
                                                                            <div className="double-route-half">
                                                                                <div className="flex items-center justify-center gap-1"><span className="text-sm mr-0.5 opacity-90">◴</span><span>{formatDuration(day.durationHours2, day.durationMins2)}</span><span className="opacity-60">•</span><span>{day.cargo2 || '-'}</span></div>
                                                                                <div className="flex items-center justify-center gap-1 opacity-80 text-[9px]"><span>{day.startComp2 || '◇'}</span> <span>➤</span> <span>{day.destComp2 || '◇'}</span></div>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="flex flex-col justify-center h-full w-full space-y-1 px-1 py-1 font-normal" style={textCustomColorStyle}>
                                                                            <div className="grid grid-cols-[1fr_auto_1fr] items-center w-full gap-0.5 px-0.5">
                                                                                <div className="flex items-center justify-center w-full py-0.5">
                                                                                    <span className="flex items-center justify-center gap-1 whitespace-nowrap"><span className="text-sm leading-none flex-shrink-0">◴</span><span className={getDynamicFontSize(formatDuration(day.durationHours, day.durationMins))}>{formatDuration(day.durationHours, day.durationMins)}</span></span>
                                                                                </div>
                                                                                <span className="flex-shrink-0 px-0.5 opacity-50 text-xs text-center leading-none">•</span>
                                                                                <div className="flex items-center justify-center w-full py-0.5">
                                                                                    {day.isConvoy && (day.startComp || day.destComp) ? (
                                                                                        <button type="button" onClick={(e) => { e.stopPropagation(); setConvoyDetailsData(day); }} className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] px-2 py-0.5 rounded transition-all shadow flex items-center gap-1 cursor-pointer"><span>🚛</span> <span className="whitespace-nowrap" style={textCustomColorStyle}>Convoy Link</span></button>
                                                                                    ) : (
                                                                                        <span className={`text-center whitespace-nowrap ${getDynamicFontSize(day.cargo)}`} title={day.cargo || ''}>{day.cargo || '-'}</span>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                            {(!day.startComp && !day.destComp && day.isConvoy) ? (
                                                                                <div className="w-full flex items-center justify-center px-1 py-1">
                                                                                    <button type="button" onClick={(e) => { e.stopPropagation(); setConvoyDetailsData(day); }} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-black px-3 py-1.5 rounded-lg transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer" style={textCustomColorStyle}><span>🚛</span><span className="whitespace-nowrap tracking-wide">Convoy Link</span></button>
                                                                                </div>
                                                                            ) : (
                                                                                <div className="grid grid-cols-[1fr_auto_1fr] items-center w-full gap-0.5 px-0.5">
                                                                                    <div className="flex items-center justify-center w-full py-0.5 overflow-hidden">
                                                                                        {companyLogos[day.startComp] ? (<img src={resolveMediaUrl(companyLogos[day.startComp])} alt={day.startComp} className="h-5 max-w-[65px] object-contain drop-shadow" title={day.startComp} />) : (<span className={`text-center opacity-90 whitespace-nowrap ${getDynamicFontSize(day.startComp)}`} title={day.startComp || ''}>{day.startComp || '◇'}</span>)}
                                                                                    </div>
                                                                                    <span className="flex-shrink-0 px-0.5 opacity-90 text-[10px] text-center leading-none">➤</span>
                                                                                    <div className="flex items-center justify-center w-full py-0.5 overflow-hidden">
                                                                                        {companyLogos[day.destComp] ? (<img src={resolveMediaUrl(companyLogos[day.destComp])} alt={day.destComp} className="h-5 max-w-[65px] object-contain drop-shadow" title={day.destComp} />) : (<span className={`text-center opacity-90 whitespace-nowrap ${getDynamicFontSize(day.destComp)}`} title={day.destComp || ''}>{day.destComp || '◇'}</span>)}
                                                                                    </div>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}

                                                    <div style={{ gridColumn: 9, gridRow: '1 / 4' }} className="flex flex-col h-full">
                                                    <div className={`!h-full !max-h-none flex flex-col items-center justify-center py-2 rounded-xl side-bar-vertical font-['Outfit'] ${isRightDisabled ? 'bg-transparent border-transparent text-transparent pointer-events-none select-none' : 'side-bar-vertical-active bg-[#0d0f18]/90 hover:bg-[#161928] border border-white/25 shadow-[0_6px_18px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.25)] text-white'}`}
                                                        onClick={() => {
                                                            if (isRightDisabled) return;
                                                            const currentDrv = driverRight || 'OFFEN';
                                                            const nextIdx = (DRIVER_OPTIONS.indexOf(currentDrv) + 1) % DRIVER_OPTIONS.length;
                                                            const nextDriver = DRIVER_OPTIONS[nextIdx];
                                                            const newStore = JSON.parse(JSON.stringify(store));
                                                            const targetW = newStore[activeYear]?.[mIdx]?.weeks?.[wIdx];
                                                            if (targetW) { targetW.driverRight = nextDriver; setStore(newStore); saveSingleMonthField(activeYear, mIdx, 'weeks', newStore[activeYear][mIdx].weeks); logActivity('Fahrer geändert (Rechts)', `KW ${week.kwNumber}: ${nextDriver}`); }
                                                        }}>
                                                        {!isRightDisabled && (
                                                            <div className="flex-1 flex flex-col items-center justify-center gap-2 w-full">
                                                                {driverRight.split('').map((c,i) => (
                                                                    <span key={i} className="block text-center font-black text-base leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{c}</span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {showBottomBanners ? (
                                                    monthBottomBanners.map((b) => {
                                                        const baseCol = b.color || '#cc0000';
                                                        const isLightText = (b.textColor || '#ffffff').toLowerCase() === '#ffffff';
                                                        return (
                                                            <div key={b.id} className={`banner-item px-3 py-1 text-center flex items-center justify-center cursor-pointer ${b.fontClass || 'font-[\'Outfit\']'} ${b.isBold !== false ? 'font-black' : 'font-normal'}`}
                                                                style={{
                                                                    gridColumn: `${(b.startDayIdx !== undefined ? b.startDayIdx : 0) + 2} / ${(b.endDayIdx !== undefined ? b.endDayIdx : 6) + 3}`,
                                                                    gridRow: 3,
                                                                    background: `linear-gradient(135deg, ${shadeColor(baseCol, 15)} 0%, ${baseCol} 55%, ${shadeColor(baseCol, -28)} 100%)`,
                                                                    color: b.textColor || '#ffffff',
                                                                    textShadow: isLightText ? '0 1px 4px rgba(0,0,0,0.65)' : '0 1px 0 rgba(255,255,255,0.45)'
                                                                }}
                                                                onClick={() => openEditBannerModal(mIdx, wIdx, b.id, 'bottom')}>
                                                                <span className={`relative z-10 w-full block text-center px-1 line-clamp-2 overflow-hidden ${getBannerSizeClassBySpan(b.startDayIdx, b.endDayIdx)}`}>{b.text}</span>
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="banner-spacer" style={{ gridColumn: '2 / 9', gridRow: 3 }}></div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </main>
                )}

                {activeYear && viewMode === 'stunden' && (
                    <main className={`w-full space-y-12 flex-grow pb-8 relative z-10 font-['Outfit'] view-fade-wrapper ${isViewFadingOut ? 'is-fading-out' : 'is-fading-in'}`}>
                        <div className="flex justify-end items-center bg-black/20 p-2.5 px-4 rounded-2xl border border-white/5">
                            <button onClick={() => { setJanuarOvertimeInput(store[activeYear]?.[0]?.vormonatUeberstunden || "00:00:00"); setShowJanuarOvertimeModal(true); }} className="btn-pop-purple px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"><span>⏱️</span> Vorjahres-Überstunden (Start Januar)</button>
                        </div>
                        {(() => {
                            let accumulatedUeberstunden = parseHHMMSS2Mins(store[activeYear]?.[0]?.vormonatUeberstunden || "00:00:00");

                            const getDayFromStore = (fullDate) => {
                                if (!fullDate) return null;
                                const [, mm] = fullDate.split('-');
                                const trueMonthIdx = parseInt(mm, 10) - 1;
                                const monthData = store[activeYear]?.[trueMonthIdx];
                                if (!monthData) return null;
                                for (const w of monthData.weeks || []) {
                                    const found = (w.days || []).find(d => d.fullDate === fullDate);
                                    if (found) return found;
                                }
                                return null;
                            };

                            const getDayMinutesForStundenplan = (d) => {
                                if (!d) return 0;
                                if (d.isFrei && d.freiType === 'X') return 15;
                                if (d.isFrei) return 0;
                                let m = parseTimeToMins(d.durationHours, d.durationMins);
                                if (d.isDoubleRoute) m += parseTimeToMins(d.durationHours2, d.durationMins2);
                                return m;
                            };

                            const allYearWeeksMap = new Map();
                            (store[activeYear] || []).forEach(m => {
                                (m.weeks || []).forEach(w => {
                                    if (w && w.kwNumber && w.days) {
                                        const sundayDate = w.days[6]?.fullDate;
                                        if (sundayDate && parseInt(sundayDate.split('-')[0], 10) === activeYear) {
                                            if (!allYearWeeksMap.has(w.kwNumber)) allYearWeeksMap.set(w.kwNumber, w);
                                        }
                                    }
                                });
                            });
                            const allYearWeeks = Array.from(allYearWeeksMap.values());

                            return (store[activeYear] || []).map((month, mIdx) => {
                                const monthWeeks = allYearWeeks.filter(w => {
                                    if (!w.days || !w.days[6] || !w.days[6].fullDate) return false;
                                    const sundayMonthIdx = parseInt(w.days[6].fullDate.split('-')[1], 10) - 1;
                                    return sundayMonthIdx === mIdx;
                                }).sort((a, b) => (a.kwNumber || 0) - (b.kwNumber || 0));

                                const resolvedAllWeeks = monthWeeks.map(w => {
                                    const days = (w.days || []).map(d => {
                                        const storeDay = getDayFromStore(d?.fullDate);
                                        return storeDay || d;
                                    });
                                    let weekMins = 0;
                                    days.forEach(d => { weekMins += getDayMinutesForStundenplan(d); });
                                    return { ...w, days, weekMins };
                                });

                                let visibleResolvedWeeks = resolvedAllWeeks;
                                if (resolvedAllWeeks.length > 5) {
                                    visibleResolvedWeeks = resolvedAllWeeks.slice(1);
                                }

                                let totalDiffMins = 0;
                                resolvedAllWeeks.forEach(w => { totalDiffMins += (w.weekMins - 105); });

                                const currentVormonat = mIdx === 0 ? parseHHMMSS2Mins(store[activeYear]?.[0]?.vormonatUeberstunden || "00:00:00") : accumulatedUeberstunden;
                                const currentFolgemonat = currentVormonat + Math.round(totalDiffMins);
                                accumulatedUeberstunden = currentFolgemonat;
                                const prevMIdx = (mIdx - 1 + 12) % 12;
                                const nextMIdx = (mIdx + 1) % 12;
                                const prevMonthImg = store[activeYear]?.[prevMIdx]?.monthImage;
                                const nextMonthImg = store[activeYear]?.[nextMIdx]?.monthImage;

                                return (
                                    <div key={mIdx} id={`month-sec-${mIdx}`} className="space-y-6 liquid-glass-card p-6 sm:p-8 scroll-mt-24 relative overflow-hidden animate-fade-in-soft">
                                        {month.monthBgImage && (<div className="absolute inset-0 pointer-events-none z-0 bg-center bg-cover bg-no-repeat opacity-25 month-bg-fade transition-all w-full h-full" style={{ backgroundImage: `url(${resolveMediaUrl(month.monthBgImage)})` }} />)}
                                        <div className="relative z-10 flex flex-col items-center justify-center">
                                            {month.monthImage ? (<div className={`w-full flex justify-center ${isDecoMode ? 'cursor-pointer group' : ''}`} onClick={() => { if (isDecoMode) { setSelectedMonthIdxForImage(mIdx); setActiveModal('monthImage'); } }}><div className="month-image-fixed-container relative overflow-hidden"><img src={resolveMediaUrl(month.monthImage)} alt={month.monthName} className="object-contain w-full h-full" />{isDecoMode && (<span className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-sm font-bold text-white transition-opacity">Bild ändern (Deco aktiv)</span>)}</div></div>) : (<div onClick={() => { if (isDecoMode) { setSelectedMonthIdxForImage(mIdx); setActiveModal('monthImage'); } }} className={`text-white font-black text-3xl sm:text-4xl py-4 px-8 rounded-2xl text-center tracking-widest uppercase shadow-2xl font-konkhmer border border-white/20 backdrop-blur-md liquid-glass-inner ${isDecoMode ? 'cursor-pointer hover:border-purple-500' : ''}`}>{month.monthName} {activeYear}</div>)}
                                        </div>
                                        <div className="relative z-10 flex flex-wrap items-center justify-center gap-8 pt-2">
                                            <div className="liquid-glass-inner h-24 sm:h-28 px-5 rounded-2xl flex items-center gap-5 border border-white/10 shadow-xl overflow-hidden">
                                                {prevMonthImg ? (<img src={resolveMediaUrl(prevMonthImg)} alt="Vormonat" className="h-full w-auto max-w-[130px] object-contain drop-shadow-lg scale-110" title={MONTH_NAMES[prevMIdx]} />) : (<span className="text-sm uppercase font-black text-gray-400">{MONTH_SHORT_NAMES[prevMIdx]}</span>)}
                                                <span className="font-spartan font-black text-2xl text-white">{formatMinsToTHM(currentVormonat)}</span>
                                            </div>
                                            <div className="text-purple-400 text-xl opacity-60">➔</div>
                                            <div className="liquid-glass-inner h-24 sm:h-28 px-5 rounded-2xl flex items-center gap-5 border border-white/10 shadow-xl overflow-hidden">
                                                {nextMonthImg ? (<img src={resolveMediaUrl(nextMonthImg)} alt="Folgemonat" className="h-full w-auto max-w-[130px] object-contain drop-shadow-lg scale-110" title={MONTH_NAMES[nextMIdx]} />) : (<span className="text-sm uppercase font-black text-gray-400">{MONTH_SHORT_NAMES[nextMIdx]}</span>)}
                                                <span className={`font-spartan font-black text-2xl ${currentFolgemonat >= 0 ? 'text-emerald-300' : 'text-rose-400'}`}>{formatMinsToTHM(currentFolgemonat)}</span>
                                            </div>
                                        </div>
                                        <div className={`relative z-10 ${visibleResolvedWeeks.length === 5 ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4' : 'flex flex-wrap justify-center gap-4 pt-4'}`}>
                                            {visibleResolvedWeeks.map((week, wIdx) => {
                                                const weekMins = week.weekMins;
                                                const sollMins = 105;
                                                const diffMins = weekMins - sollMins;
                                                const targetReached = diffMins >= 0;
                                                const kwDriver = week.driverLeft || 'X';
                                                const kwDriverShort = kwDriver === 'URLAUB' ? 'U' : (kwDriver === 'POKI' ? 'P' : (kwDriver === 'TABI' ? 'T' : 'X'));
                                                return (
                                                    <div key={`${week.kwNumber}-${wIdx}`} className={`liquid-glass-inner rounded-2xl overflow-hidden flex flex-col justify-between shadow-2xl transition-all hover:border-purple-500/50 hover:shadow-[0_0_25px_rgba(168,85,247,0.25)] ${visibleResolvedWeeks.length === 5 ? '' : 'w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(20%-0.8rem)]'}`}>
                                                        <div className="relative text-white py-3 px-4 border-b border-white/15 backdrop-blur-md bg-black/25 flex items-center justify-center">
                                                            <span className="font-['Gabarito'] font-extrabold text-xl tracking-wider uppercase">KW {week.kwNumber}</span>
                                                            <span className="absolute right-3.5 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black border bg-purple-950/80 text-purple-300 border-purple-500/40">{kwDriverShort}</span>
                                                        </div>
                                                        <div className="p-3 space-y-2 text-sm font-semibold">
                                                            {week.days.map((day, dIdx) => {
                                                                const dayMins = getDayMinutesForStundenplan(day);
                                                                const isDayX = day?.isFrei && day?.freiType === 'X';
                                                                const isDayFrei = (day?.isFrei && day?.freiType !== 'X') || (!day?.isFrei && dayMins === 0 && !day?.durationHours && !day?.durationMins);
                                                                const isOpen = !day?.isFrei && dayMins === 0;
                                                                const isEmpty = isDayFrei || isDayX || isOpen;

                                                                return (
                                                                    <div key={dIdx} id={`day-node-${day?.fullDate}`} className={`h-[38px] min-h-[38px] max-h-[38px] px-3 rounded-xl flex items-center justify-between border transition-all stunden-bubble ${isEmpty ? 'stunden-bubble-empty' : 'text-gray-100'}`}>
                                                                        <span className="font-['Konkhmer_Sleokchher'] text-xs tracking-wider">{WEEKDAYS_SHORT[dIdx]}, {day?.date}</span>
                                                                        {isOpen ? (
                                                                            <span className="font-['Protest_Strike'] text-gray-500 text-sm tracking-wide font-normal">OFFEN</span>
                                                                        ) : isDayX ? (
                                                                            <span className="font-['Protest_Strike'] text-gray-500 text-xs tracking-wide font-normal">X (15m)</span>
                                                                        ) : isDayFrei ? (
                                                                            <span className="font-['Protest_Strike'] text-gray-500 text-sm tracking-wide font-normal">FREI</span>
                                                                        ) : (
                                                                            <span className="font-spartan font-bold text-sm text-purple-200">{formatMinsToTHM(dayMins)}</span>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                        <div className="text-white font-black text-center py-3 text-lg sm:text-xl tracking-widest font-spartan border-t border-white/10 backdrop-blur-md bg-black/30">» {formatMinsToTHM(weekMins)} «</div>
                                                        <div className="bg-black/30 backdrop-blur-md p-3.5 flex items-center justify-between border-t border-white/10">
                                                            <div className={`flex items-center gap-1.5 text-sm font-bold ${targetReached ? 'text-emerald-400' : 'text-rose-400'}`}><span className={`w-4 h-4 rounded-full flex items-center justify-center text-black text-[10px] font-black ${targetReached ? 'bg-emerald-400' : 'bg-rose-500'}`}>{targetReached ? '+' : '-'}</span><span>1h 45m</span></div>
                                                            <div className={`font-spartan text-lg font-black ${targetReached ? 'text-emerald-300' : 'text-rose-400'}`}>{formatMinsToTHM(diffMins)}</div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            });
                        })()}
                    </main>
                )}

                {activeYear && viewMode === 'jahresplaner' && (
                    <main className={`w-full pb-8 relative z-10 font-['Outfit'] space-y-8 view-fade-wrapper ${isViewFadingOut ? 'is-fading-out' : 'is-fading-in'}`}>
                        <div className="flex justify-between items-center bg-black/30 p-3 px-5 rounded-2xl border border-white/10">
                            <span className="text-sm font-bold text-gray-300">📅 Jahresübersicht & Abwesenheiten</span>
                            <button onClick={() => setShowVacationModal(true)} className="btn-pop-purple px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"><span>🌴</span> Sperrzeiten & Urlaube verwalten</button>
                        </div>
                        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-12 gap-2">
                            {(store[activeYear] || []).map((month, mIdx) => {
                                const allMonthDays = [];
                                let mDriverU = 0, mDriverX = 0, mDriverP = 0, mDriverT = 0;
                                month.weeks.forEach(w => {
                                    w.days.forEach(d => {
                                        if (!d.isOtherMonth) {
                                            allMonthDays.push({ ...d, kw: w.kwNumber, driverLeft: w.driverLeft, driverRight: w.driverRight });
                                            const parts = d.date.split('.');
                                            const dayNum = parseInt(parts[0], 10);
                                            const dObj = new Date(activeYear, mIdx, dayNum);
                                            const dayOfWeek = (dObj.getDay() + 6) % 7;
                                            if (dayOfWeek === 0) {
                                                const drv = w.driverLeft || 'X';
                                                if (drv === 'URLAUB') mDriverU++;
                                                else if (drv === 'POKI') mDriverP++;
                                                else if (drv === 'TABI') mDriverT++;
                                                else mDriverX++;
                                            }
                                        }
                                    });
                                });
                                return (
                                    <div key={mIdx} id={`month-sec-${mIdx}`} className="flex flex-col liquid-glass-card rounded-2xl overflow-hidden relative scroll-mt-24 justify-between animate-fade-in-soft">
                                        <div>
                                            {month.monthBgImage && (<div className="absolute inset-0 pointer-events-none z-0 bg-center bg-cover bg-no-repeat opacity-25 month-bg-fade transition-all w-full h-full" style={{ backgroundImage: `url(${resolveMediaUrl(month.monthBgImage)})` }} />)}
                                            <div className="relative z-10 py-2 px-1 text-center border-b border-white/10 bg-black/30 backdrop-blur-md flex items-center justify-center">
                                                {month.monthImage ? (<img src={resolveMediaUrl(month.monthImage)} alt={month.monthName} className="h-7 object-contain drop-shadow" />) : (<span className="text-white font-extrabold text-xs uppercase tracking-wider">{month.monthName}</span>)}
                                            </div>
                                            <div className="relative z-10 flex flex-col divide-y divide-white/5 text-[10px] p-1 space-y-0.5">
                                                {allMonthDays.map((d, idx) => {
                                                    const parts = d.date.split('.');
                                                    const dayNum = parseInt(parts[0], 10) || (idx + 1);
                                                    const date = new Date(activeYear, mIdx, dayNum);
                                                    const dayOfWeekIdx = (date.getDay() + 6) % 7;
                                                    const dayShort = WEEKDAYS_SHORT[dayOfWeekIdx];
                                                    const isMontag = dayOfWeekIdx === 0;
                                                    const vacationMatch = getIngameVacationForDate(d.fullDate);
                                                    const rawDriver = d.driverLeft || 'X';
                                                    let driverLabel = 'X';
                                                    if (rawDriver === 'URLAUB') driverLabel = 'U';
                                                    else if (rawDriver === 'POKI') driverLabel = 'P';
                                                    else if (rawDriver === 'TABI') driverLabel = 'T';
                                                    const routeBadges = [];
                                                    if (d.isDoubleRoute) {
                                                        if (d.route1Badge) routeBadges.push(d.route1Badge);
                                                        if (d.route2Badge) routeBadges.push(d.route2Badge);
                                                    }
                                                    let badgeLetter = null;
                                                    if (routeBadges.length === 0) {
                                                        if (d.dayHeaderImage === badgeImages.badge1) badgeLetter = 'T';
                                                        else if (d.dayHeaderImage === badgeImages.badge2) badgeLetter = 'P';
                                                    }
                                                    const isDayRealFrei = d.isFrei && d.freiType !== 'X';
                                                    const isDayX = d.isFrei && d.freiType === 'X';
                                                    return (
                                                        <div key={idx} id={`day-node-${d.fullDate}`} onClick={() => handlePlanerDayClick(mIdx, d.fullDate)} className={`h-6 min-h-[24px] max-h-[24px] flex items-center justify-between px-2 cursor-pointer transition-all rounded-lg ${vacationMatch ? 'bg-purple-950/90 border border-purple-500/50 text-white' : isDayRealFrei ? 'planer-frei-bubble' : isDayX ? 'planer-x-bubble' : 'liquid-glass-inner text-white hover:brightness-125'}`}>
                                                            <div className="flex items-center gap-1 truncate">
                                                                <span className="font-mono text-white/60 w-3.5 text-[9px]">{dayNum}</span>
                                                                <span className="text-[10px]">{dayShort}</span>
                                                                {isDayRealFrei && <span className="text-[8.5px] text-gray-400 uppercase ml-0.5 font-normal">frei</span>}
                                                                {vacationMatch && <span className="text-[8.5px] bg-black/40 px-1 rounded text-purple-200 truncate ml-0.5">🌴 {vacationMatch.title || 'Urlaub'}</span>}
                                                            </div>
                                                            <div className="flex items-center gap-0.5">
                                                                {routeBadges.map((rb, ri) => (
                                                                    <span key={ri} className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8.5px] font-black border ${rb === 'T' ? 'bg-purple-950 text-purple-300 border-purple-400' : 'bg-indigo-950 text-indigo-300 border-indigo-400'}`} title={`${rb === 'T' ? 'Tabi' : 'Poki'} Badge (Route ${ri + 1})`}>{rb}</span>
                                                                ))}
                                                                {badgeLetter && (<span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8.5px] font-black border ${badgeLetter === 'T' ? 'bg-purple-950 text-purple-300 border-purple-400' : 'bg-indigo-950 text-indigo-300 border-indigo-400'}`} title={`${badgeLetter === 'T' ? 'Tabi' : 'Poki'} Badge`}>{badgeLetter}</span>)}
                                                                {isMontag && (<span className="w-3.5 h-3.5 rounded flex items-center justify-center text-[8.5px] font-black border bg-black/50 text-purple-300 border-purple-500/30">{driverLabel}</span>)}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <div className="relative z-10 p-2 border-t border-white/15 bg-black/80 flex flex-col gap-1 text-center">
                                            <div className="grid grid-cols-2 gap-1 text-xs font-black">
                                                <div className={`bg-purple-950/60 text-purple-300 py-0.5 rounded-md border border-purple-500/20 ${mDriverP > 0 ? 'opacity-100' : 'opacity-0'}`}>P: {mDriverP}x</div>
                                                <div className={`bg-purple-950/60 text-purple-300 py-0.5 rounded-md border border-purple-500/20 ${mDriverT > 0 ? 'opacity-100' : 'opacity-0'}`}>T: {mDriverT}x</div>
                                                <div className={`bg-amber-950/60 text-amber-300 py-0.5 rounded-md border border-amber-500/20 ${mDriverU > 0 ? 'opacity-100' : 'opacity-0'}`}>U: {mDriverU}x</div>
                                                <div className={`bg-black/60 text-gray-400 py-0.5 rounded-md border border-white/5 ${mDriverX > 0 ? 'opacity-100' : 'opacity-0'}`}>X: {mDriverX}x</div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="liquid-glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6">
                            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/10 pb-4">
                                <div className="flex items-center gap-3"><span className="text-4xl">🏖️</span><div><h3 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-white">Urlaubsübersicht der 4 Jahreszeiten ({activeYear})</h3><p className="text-xs text-purple-300">Klicke auf eine Karte zum Bearbeiten von Ort, Zeitraum & Hintergrundbild</p></div></div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {currentYearSeasonals.map((s) => {
                                    const isSplitSeason = s.id === 'sommer' || s.id === 'winter';
                                    const autoDuration = calculateAutoDuration(s.startDate, s.endDate);
                                    const countdownText = calculateCountdownToStart(s.startDate);
                                    const bgImg = seasonalBgImages[s.id];
                                    const vacStats = calculateVacationStats(s.startDate, s.endDate);
                                    return (
                                        <div key={s.id} onClick={() => setEditingSeasonData({ ...s })} className="liquid-glass-inner p-6 rounded-3xl border border-white/15 relative overflow-hidden shadow-2xl cursor-pointer hover:border-purple-400 hover:shadow-[0_0_35px_rgba(168,85,247,0.35)] transition-all group min-h-[320px] flex flex-col justify-between">
                                            {bgImg && (<div className="absolute inset-0 bg-cover bg-center pointer-events-none opacity-40 group-hover:opacity-55 transition-opacity" style={{ backgroundImage: `url(${resolveMediaUrl(bgImg)})` }} />)}
                                            <div className="relative z-10 flex justify-between items-center border-b border-white/15 pb-4 bg-black/40 -mx-6 -mt-6 p-5">
                                                <div className="flex items-center gap-3"><span className="text-4xl drop-shadow">{s.emoji}</span><div><h4 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider font-['Outfit'] drop-shadow">{s.name}</h4></div></div>
                                                <div className="text-right"><span className="text-xl sm:text-2xl font-black text-purple-200 drop-shadow">{s.location || '—'}</span></div>
                                            </div>
                                            <div className="relative z-10 py-4 flex flex-col items-center justify-center text-center">
                                                <div className="season-date-bubble text-xl sm:text-2xl font-black font-spartan tracking-widest px-6 py-2 rounded-2xl">
                                                    {s.startDate && s.endDate ? `${formatDateToGerman(s.startDate)} bis ${formatDateToGerman(s.endDate)}` : 'Noch kein Zeitraum eingetragen'}
                                                </div>
                                                <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                                                    <span className="text-xs font-bold text-purple-300 bg-purple-950/80 px-3 py-1 rounded-full border border-purple-500/40">Dauer: {autoDuration}</span>
                                                    {countdownText && (<span className="text-xs font-black text-emerald-300 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/40 animate-pulse">{countdownText}</span>)}
                                                </div>
                                            </div>
                                            {/* NEU: Statistik-Bubbles für den Urlaubszeitraum */}
                                            {vacStats && (
                                                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-white/10">
                                                    <div className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-xl px-2 py-1.5 text-center">
                                                        <div className="text-[9px] uppercase font-bold text-purple-300 tracking-wider">P-Routen</div>
                                                        <div className="text-lg font-black text-white font-spartan">{vacStats.pRoutes}</div>
                                                    </div>
                                                    <div className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-xl px-2 py-1.5 text-center">
                                                        <div className="text-[9px] uppercase font-bold text-purple-300 tracking-wider">T-Routen</div>
                                                        <div className="text-lg font-black text-white font-spartan">{vacStats.tRoutes}</div>
                                                    </div>
                                                    <div className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-xl px-2 py-1.5 text-center">
                                                        <div className="text-[9px] uppercase font-bold text-emerald-300 tracking-wider">Gefahren</div>
                                                        <div className="text-lg font-black text-white font-spartan">{vacStats.daysDriven}T</div>
                                                    </div>
                                                    <div className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-xl px-2 py-1.5 text-center">
                                                        <div className="text-[9px] uppercase font-bold text-rose-300 tracking-wider">Frei</div>
                                                        <div className="text-lg font-black text-white font-spartan">{vacStats.daysFree}T</div>
                                                    </div>
                                                    <div className="col-span-full bg-black/50 backdrop-blur-sm border border-white/10 rounded-xl px-3 py-1.5 text-center">
                                                        <div className="text-[9px] uppercase font-bold text-amber-300 tracking-wider">Gesamtstunden</div>
                                                        <div className="text-lg font-black text-white font-spartan">{formatMinsToTHM(vacStats.totalMins)}</div>
                                                    </div>
                                                </div>
                                            )}
                                            {/* Badges jetzt kleiner und dezent */}
                                            <div className="relative z-10 flex justify-center items-center pt-3 border-t border-white/10">
                                                {isSplitSeason ? (
                                                    <div className="flex items-center gap-4">
                                                        <div className="season-badge-bubble flex flex-col items-center gap-1 px-4 py-2 rounded-2xl min-w-[90px]">
                                                            <span className="season-badge-label text-[10px] uppercase font-bold tracking-wider">1. Hälfte</span>
                                                            <img src={resolveMediaUrl(s.badgeFirst === 'P' ? badgeImages.badge2 : badgeImages.badge1)} alt="Badge" className="h-8 object-contain" />
                                                        </div>
                                                        <div className="season-badge-bubble flex flex-col items-center gap-1 px-4 py-2 rounded-2xl min-w-[90px]">
                                                            <span className="season-badge-label text-[10px] uppercase font-bold tracking-wider">2. Hälfte</span>
                                                            <img src={resolveMediaUrl(s.badgeSecond === 'P' ? badgeImages.badge2 : badgeImages.badge1)} alt="Badge" className="h-8 object-contain" />
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="season-badge-bubble flex flex-col items-center gap-1 px-6 py-2 rounded-2xl min-w-[110px]">
                                                        <img src={resolveMediaUrl(s.badgeChoice === 'P' ? badgeImages.badge2 : badgeImages.badge1)} alt="Badge" className="h-10 object-contain" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
</main>
                )}

                {activeYear && viewMode === 'infos' && (
                    <main className={`w-full pb-8 relative z-10 font-['Outfit'] space-y-6 view-fade-wrapper ${isViewFadingOut ? 'is-fading-out' : 'is-fading-in'}`}>
                        {/* 1. Jahres-Highlights & Rekorde */}
                        {advancedStats && (
                            <div className="liquid-glass-card p-6 sm:p-7 rounded-3xl border border-purple-500/30 space-y-5">
                                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                    <h3 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white font-['Outfit'] flex items-center gap-2.5">
                                        <span>🏆</span> Jahres-Highlights & Rekorde ({activeYear})
                                    </h3>
                                    <span className="text-xs font-bold text-purple-300">Auswertung aller Kalendertage</span>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
                                    <div className="liquid-glass-inner p-4 rounded-2xl border border-amber-400/30 bg-black/40 text-center flex flex-col justify-between space-y-1">
                                        <span className="text-[11px] uppercase font-black text-amber-300 tracking-wider">🔥 Längste Streak</span>
                                        <div className="text-3xl sm:text-4xl font-black text-white font-spartan my-1">{advancedStats.maxDriveStreak} <span className="text-lg font-bold text-amber-300">Tage</span></div>
                                        <div className="text-[11px] font-mono text-amber-200/90 font-bold">
                                            {advancedStats.bestDriveStart ? (advancedStats.bestDriveStart === advancedStats.bestDriveEnd ? advancedStats.bestDriveStart : `${advancedStats.bestDriveStart} bis ${advancedStats.bestDriveEnd}`) : '—'}
                                        </div>
                                        <span className="text-[10px] text-gray-400">ohne Unterbrechung</span>
                                    </div>
                                    <div className="liquid-glass-inner p-4 rounded-2xl border border-cyan-400/30 bg-black/40 text-center flex flex-col justify-between space-y-1">
                                        <span className="text-[11px] uppercase font-black text-cyan-300 tracking-wider">🏖️ Längste Pause</span>
                                        <div className="text-3xl sm:text-4xl font-black text-white font-spartan my-1">{advancedStats.maxFreeStreak} <span className="text-lg font-bold text-cyan-300">Tage</span></div>
                                        <div className="text-[11px] font-mono text-cyan-200/90 font-bold">
                                            {advancedStats.bestFreeStart ? (advancedStats.bestFreeStart === advancedStats.bestFreeEnd ? advancedStats.bestFreeStart : `${advancedStats.bestFreeStart} bis ${advancedStats.bestFreeEnd}`) : '—'}
                                        </div>
                                        <span className="text-[10px] text-gray-400">am Stück FREI (ohne X)</span>
                                    </div>
                                    <div className="liquid-glass-inner p-4 rounded-2xl border border-emerald-400/30 bg-black/40 text-center flex flex-col justify-between space-y-1">
                                        <span className="text-[11px] uppercase font-black text-emerald-300 tracking-wider">🚛 Touren Gesamt</span>
                                        <div className="text-3xl sm:text-4xl font-black text-white font-spartan my-1">{advancedStats.totalTours}</div>
                                        <div className="text-[11px] font-mono text-emerald-200/90 font-bold">und {advancedStats.totalFreeDaysCount} Tage frei in diesem Jahr</div>
                                        <span className="text-[10px] text-gray-400">erledigte Routen</span>
                                    </div>
                                    <div className="liquid-glass-inner p-4 rounded-2xl border border-purple-400/30 bg-black/40 text-center flex flex-col justify-between space-y-1">
                                        <span className="text-[11px] uppercase font-black text-purple-300 tracking-wider">⏱️ Fahrzeit Gesamt</span>
                                        <div className="text-2xl sm:text-3xl font-black text-white font-spartan my-1">{formatMinsToTHM(advancedStats.totalDrivingMinutes)}</div>
                                        <div className="text-[11px] font-mono text-purple-200/90 font-bold">{Math.round(advancedStats.totalDrivingMinutes / 60)} Stunden</div>
                                        <span className="text-[10px] text-gray-400">reine Lenkzeit {activeYear}</span>
                                    </div>
                                    <div className="col-span-2 md:col-span-1 liquid-glass-inner p-4 rounded-2xl border border-pink-400/30 bg-black/40 text-center flex flex-col justify-between space-y-1">
                                        <span className="text-[11px] uppercase font-black text-pink-300 tracking-wider">⌀ Zeit / Fahrtag</span>
                                        <div className="text-2xl sm:text-3xl font-black text-white font-spartan my-1">{formatMinsToTHM(advancedStats.avgMinsPerDrivenDay)}</div>
                                        <div className="text-[11px] font-mono text-pink-200/90 font-bold">⌀ {formatMinsToTHM(advancedStats.avgMinsPerWeek)} pro Woche</div>
                                        <span className="text-[10px] text-gray-400">({advancedStats.activeWeeksCount} aktive Wochen)</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 2. ProMods-Streik Historie */}
                        {promodsStrikeData && promodsStrikeData.strikePeriods.length > 0 && (
                            <div className="liquid-glass-card p-5 sm:p-6 rounded-3xl border border-red-500/25 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-xl">🚨</span>
                                        <h3 className="text-base sm:text-lg font-black uppercase tracking-wider text-white font-['Outfit']">
                                            ProMods-Streiks ({activeYear})
                                        </h3>
                                    </div>
                                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-950/70 border border-red-500/30 text-red-300">
                                        {promodsStrikeData.strikePeriods.length} Phasen • {promodsStrikeData.totalStrikeDays} Tage
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                    {promodsStrikeData.strikePeriods.map((p, idx) => {
                                        const kwText = p.startKw === p.endKw ? `KW ${p.startKw}` : `KW ${p.startKw}–${p.endKw}`;
                                        const dateText = p.startDate === p.endDate
                                            ? `${p.startDayName}, ${p.startDate}`
                                            : `${p.startDayName}, ${p.startDate} – ${p.endDayName}, ${p.endDate}`;

                                        return (
                                            <div key={idx} className="liquid-glass-inner p-3.5 rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-950/20 via-black/40 to-black/60 shadow-md flex items-center justify-between gap-3 hover:border-red-400/40 transition-colors">
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-sm font-black text-white font-['Outfit'] tracking-wide">{kwText}</span>
                                                    <span className="text-xs font-semibold text-red-200/85 truncate">{dateText}</span>
                                                </div>
                                                <span className="shrink-0 text-xs font-black px-2.5 py-1 rounded-xl bg-red-600/80 text-white border border-red-400/30 shadow-sm whitespace-nowrap">
                                                    {p.totalDays} T.
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* 3. Jahres-Auswertung */}
                        {jahresStats && (
                            <div className="liquid-glass-card p-6 rounded-3xl border border-white/10 space-y-4">
                                <h3 className="text-base font-black uppercase tracking-wider text-purple-300 flex items-center gap-2"><span>📊</span> Jahres-Auswertung {activeYear}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="liquid-glass-inner p-3.5 rounded-2xl space-y-2 border border-white/5">
                                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Wochen-Einteilung</span>
                                        <div className={`grid gap-2 text-center pt-0.5 ${[jahresStats.countP > 0, jahresStats.countT > 0, jahresStats.countU > 0, jahresStats.countOffen > 0, jahresStats.countX > 0].filter(Boolean).length === 4 ? 'grid-cols-4' : [jahresStats.countP > 0, jahresStats.countT > 0, jahresStats.countU > 0, jahresStats.countOffen > 0, jahresStats.countX > 0].filter(Boolean).length === 3 ? 'grid-cols-3' : 'grid-cols-5'}`}>
                                            {jahresStats.countP > 0 && <div className="bg-black/40 p-2 rounded-xl border border-white/10"><div className="text-[10px] text-gray-400">Poki</div><div className="text-base font-black text-purple-300 font-spartan">{jahresStats.countP}x</div></div>}
                                            {jahresStats.countT > 0 && <div className="bg-black/40 p-2 rounded-xl border border-white/10"><div className="text-[10px] text-gray-400">Tabi</div><div className="text-base font-black text-purple-300 font-spartan">{jahresStats.countT}x</div></div>}
                                            {jahresStats.countU > 0 && <div className="bg-black/40 p-2 rounded-xl border border-amber-500/20"><div className="text-[10px] text-gray-400">Urlaub</div><div className="text-base font-black text-amber-300 font-spartan">{jahresStats.countU}x</div></div>}
                                            {jahresStats.countOffen > 0 && <div className="bg-black/40 p-2 rounded-xl border border-cyan-500/20"><div className="text-[10px] text-gray-400">Offen</div><div className="text-base font-black text-cyan-300 font-spartan">{jahresStats.countOffen}x</div></div>}
                                            {jahresStats.countX > 0 && <div className="bg-black/40 p-2 rounded-xl border border-white/5"><div className="text-[10px] text-gray-400">X</div><div className="text-base font-black text-gray-400 font-spartan">{jahresStats.countX}x</div></div>}
                                        </div>
                                    </div>
                                    <div className="liquid-glass-inner p-3.5 rounded-2xl space-y-2 border border-white/5">
                                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Fahr-Tage pro Fahrerwoche & Badges</span>
                                        <div className="grid grid-cols-2 gap-3 text-center pt-0.5">
                                            <div className="bg-black/40 p-2.5 rounded-xl border border-purple-500/30 flex flex-col justify-between">
                                                <div className="flex items-center justify-center gap-2"><img src={resolveMediaUrl(badgeImages.badge1)} alt="Tabi" className="h-4 object-contain" /><span className="text-xs font-bold text-white">Tabi</span></div>
                                                <div className="text-lg font-black text-purple-300 font-spartan my-0.5">{jahresStats.driverDaysT} <span className="text-[11px] font-normal text-gray-300">Tage gefahren</span></div>
                                                <div className="text-[10px] text-gray-400 border-t border-white/10 pt-1">Badges: {jahresStats.badgeCountT}x</div>
                                            </div>
                                            <div className="bg-black/40 p-2.5 rounded-xl border border-indigo-500/30 flex flex-col justify-between">
                                                <div className="flex items-center justify-center gap-2"><img src={resolveMediaUrl(badgeImages.badge2)} alt="Poki" className="h-4 object-contain" /><span className="text-xs font-bold text-white">Poki</span></div>
                                                <div className="text-lg font-black text-indigo-300 font-spartan my-0.5">{jahresStats.driverDaysP} <span className="text-[11px] font-normal text-gray-300">Tage gefahren</span></div>
                                                <div className="text-[10px] text-gray-400 border-t border-white/10 pt-1">Badges: {jahresStats.badgeCountP}x</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </main>
                )}
            </div>

            {previewDayData && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[9999999]">
                    <div className="liquid-glass-card eurovision-popup w-full max-w-md p-6 space-y-5 border border-purple-500/50 shadow-2xl relative">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <div className="flex items-center gap-2"><span className="text-2xl">🚛</span><div><h3 className="text-xl font-black text-white uppercase font-['Outfit']">Tages-Übersicht</h3><span className="text-xs text-purple-300 font-bold">{previewDayData.day.date} {activeYear}</span></div></div>
                            <button onClick={() => setPreviewDayData(null)} className="text-gray-400 hover:text-white w-8 h-8 flex items-center justify-center cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>
                        <div className="p-4 bg-black/50 rounded-2xl border border-white/10 space-y-3">
                            {previewDayData.day.isFrei ? (<div className="text-center py-8"><span className="text-6xl font-['Protest_Strike'] font-extrabold text-gray-400 uppercase tracking-widest">{previewDayData.day.freiType === 'X' ? 'X (Urlaub)' : 'FREI'}</span></div>) : (
                                <div className="space-y-4">
                                    <div className="bg-purple-900/30 p-3.5 rounded-xl border border-purple-500/30 space-y-2">
                                        <div className="flex items-center justify-between text-base font-black text-white"><div className="flex items-center gap-2"><span>{previewDayData.day.startFlag}</span><span>{previewDayData.day.startCity || '—'}</span></div><span>➔</span><div className="flex items-center gap-2"><span>{previewDayData.day.destCity || '—'}</span><span>{previewDayData.day.destFlag}</span></div></div>
                                        <div className="flex items-center justify-between text-xs text-gray-300 pt-1 border-t border-white/10"><span>Dauer: <b>{formatDuration(previewDayData.day.durationHours, previewDayData.day.durationMins)}</b></span><span>Fracht: <b>{previewDayData.day.cargo || '—'}</b></span></div>
                                        <div className="flex items-center justify-between text-xs text-gray-400"><span>Von: <b>{previewDayData.day.startComp || '◇'}</b></span><span>Nach: <b>{previewDayData.day.destComp || '◇'}</b></span></div>
                                    </div>
                                    {previewDayData.day.isDoubleRoute && (
                                        <div className="bg-purple-900/30 p-3.5 rounded-xl border border-purple-500/30 space-y-2">
                                            <span className="text-[10px] font-bold text-purple-300 uppercase block">Route 2</span>
                                            <div className="flex items-center justify-between text-base font-black text-white"><div className="flex items-center gap-2"><span>{previewDayData.day.startFlag2}</span><span>{previewDayData.day.startCity2 || '—'}</span></div><span>➔</span><div className="flex items-center gap-2"><span>{previewDayData.day.destCity2 || '—'}</span><span>{previewDayData.day.destFlag2}</span></div></div>
                                            <div className="flex items-center justify-between text-xs text-gray-300 pt-1 border-t border-white/10"><span>Dauer: <b>{formatDuration(previewDayData.day.durationHours2, previewDayData.day.durationMins2)}</b></span><span>Fracht: <b>{previewDayData.day.cargo2 || '—'}</b></span></div>
                                            <div className="flex items-center justify-between text-xs text-gray-400"><span>Von: <b>{previewDayData.day.startComp2 || '◇'}</b></span><span>Nach: <b>{previewDayData.day.destComp2 || '◇'}</b></span></div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <button onClick={() => setPreviewDayData(null)} className="btn-pop-ghost px-5 py-2 text-xs font-bold cursor-pointer">Schließen</button>
                            <button onClick={() => openEditFahrt(previewDayData.mIdx, previewDayData.wIdx, previewDayData.dIdx)} className="btn-pop-purple px-6 py-2 text-xs font-bold flex items-center gap-2 cursor-pointer"><span>✏️</span> Tag bearbeiten</button>
                        </div>
                    </div>
                </div>
            )}

            {showHistoryModal && isAdminJohn && (
                <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-4 z-[9999999]">
                    <div className="absolute inset-0 bg-black/55" onClick={() => setShowHistoryModal(false)}></div>
                    <div className="relative isolate w-full max-w-2xl max-h-[85vh] flex flex-col rounded-[22px] text-gray-100">
                        <div
                            className="absolute inset-0 -z-10 rounded-[22px] pointer-events-none"
                            style={{
                                background: 'linear-gradient(145deg, rgba(24, 26, 38, 0.97) 0%, rgba(14, 16, 26, 0.98) 100%)',
                                border: '1px solid rgba(255, 255, 255, 0.16)',
                                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.15)'
                            }}
                        ></div>
                        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-white/10 bg-white/[0.02] rounded-t-[22px]">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-lg">📜</div>
                                <div>
                                    <h3 className="text-lg font-black font-['Outfit'] text-white tracking-wide">Aktivitäts-Verlauf</h3>
                                    <p className="text-[11px] text-amber-200/80 font-medium">Nur sichtbar für johnlp1350@gmail.com</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setShowHistoryModal(false)} className="w-8 h-8 rounded-full text-gray-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>

                        <div className="p-5 sm:p-6 space-y-4 overflow-hidden flex flex-col flex-1">
                            {/* Tabi Anwesenheit */}
                            <div className="rounded-2xl p-3.5 bg-purple-500/10 border border-purple-400/30 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">👀</span>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-black uppercase tracking-wider text-purple-300">Tabi (stahmeln05)</span>
                                            {tabiPresence?.isOnline && (Date.now() - (tabiPresence.lastSeen || 0) < 65000) && (
                                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-black uppercase">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                                                    Gerade online
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-sm font-bold text-white mt-0.5">
                                            {tabiPresence?.isOnline && (Date.now() - (tabiPresence.lastSeen || 0) < 65000)
                                                ? 'Aktiv auf der Seite'
                                                : tabiPresence?.lastSeen
                                                    ? `Zuletzt: ${new Date(tabiPresence.lastSeen).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}`
                                                    : 'Noch kein Besuch aufgezeichnet'}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setHistoryOnlyTabi(v => !v)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${historyOnlyTabi ? 'bg-purple-600 text-white border-purple-400' : 'bg-white/5 text-gray-300 border-white/15 hover:bg-white/10'}`}
                                >
                                    {historyOnlyTabi ? '✓ Nur Tabi' : 'Alle zeigen'}
                                </button>
                            </div>

                            {/* Änderungsverlauf */}
                            <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-0.5 max-h-[50vh]">
                                {(() => {
                                    const filtered = historyOnlyTabi
                                        ? activityLog.filter(item => (item.email || '').includes('stahmeln05'))
                                        : activityLog;
                                    if (filtered.length === 0) {
                                        return <div className="text-xs text-gray-400 text-center py-8">Noch keine Aktivitäten aufgezeichnet.</div>;
                                    }
                                    return filtered.map(item => (
                                        <div key={item.id} className="flex items-center justify-between p-2.5 px-3.5 rounded-2xl bg-white/[0.05] border border-white/10 text-xs gap-3">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${item.user === 'Tabi' ? 'bg-purple-600/50 text-purple-200 border border-purple-400/40' : 'bg-emerald-600/40 text-emerald-200 border border-emerald-400/30'}`}>
                                                        {item.user || 'User'}
                                                    </span>
                                                    <span className="font-bold text-white">{item.action}</span>
                                                </div>
                                                {item.details && <div className="text-gray-300 truncate mt-1">{item.details}</div>}
                                            </div>
                                            <span className="text-[10px] text-gray-400 font-mono shrink-0">
                                                {item.timestamp ? new Date(item.timestamp).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}
                                            </span>
                                        </div>
                                    ));
                                })()}
                            </div>
                        </div>

                        <div className="flex items-center justify-end px-5 sm:px-6 py-3 border-t border-white/10 bg-black/30 rounded-b-[22px]">
                            <button type="button" onClick={() => setShowHistoryModal(false)} className="btn-pop-purple text-sm px-6 py-1.5 font-bold cursor-pointer">Schließen</button>
                        </div>
                    </div>
                </div>
            )}

            {showCityManager && (
                <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-4 z-[9999999]">
                    <div className="absolute inset-0 bg-black/55" onClick={() => setShowCityManager(false)}></div>
                    <div className="relative isolate w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[22px] text-gray-100">
                        <div
                            className="absolute inset-0 -z-10 rounded-[22px] pointer-events-none"
                            style={{
                                background: 'linear-gradient(145deg, rgba(24, 26, 38, 0.97) 0%, rgba(14, 16, 26, 0.98) 100%)',
                                border: '1px solid rgba(255, 255, 255, 0.16)',
                                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.15)'
                            }}
                        ></div>
                        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-white/10 bg-white/[0.02] rounded-t-[22px]">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-400/30 flex items-center justify-center text-lg">🏙️</div>
                                <div>
                                    <h3 className="text-lg font-black font-['Outfit'] text-white tracking-wide">Städte & Flaggen verwalten</h3>
                                    <p className="text-[11px] text-purple-200/80 font-medium">{allKnownCities.length} Städte • Automatische Flaggen-Erkennung beim Tippen</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setShowCityManager(false)} className="w-8 h-8 rounded-full text-gray-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>

                        <div className="flex-1 overflow-hidden flex flex-col px-5 sm:px-6 py-4 space-y-3">
                            <div className="rounded-2xl p-3 bg-white/[0.07] border border-white/20 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div className="flex gap-2 items-center">
                                    <FlagInputPicker flagValue={newCityFlagInput} onSelectFlag={(f) => setNewCityFlagInput(f)} />
                                    <input
                                        type="text"
                                        placeholder="+ Neue Stadt anlegen..."
                                        value={newCityNameInput}
                                        onChange={(e) => setNewCityNameInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                const trimmed = newCityNameInput.trim();
                                                if (!trimmed) return;
                                                const updatedCities = { ...customCities, [trimmed]: newCityFlagInput };
                                                const updatedDeleted = deletedCities.filter(c => c.toLowerCase() !== trimmed.toLowerCase());
                                                setCustomCities(updatedCities);
                                                setDeletedCities(updatedDeleted);
                                                if (dbRef && currentUser) {
                                                    dbRef.ref("fahrplanData/customCities").set(updatedCities).catch(err => console.error(err));
                                                    dbRef.ref("fahrplanData/deletedCities").set(updatedDeleted).catch(err => console.error(err));
                                                }
                                                setNewCityNameInput('');
                                            }
                                        }}
                                        className="flex-1 h-11 px-3 text-xs text-white bg-white/10 border border-white/20 rounded-xl outline-none placeholder:text-gray-400 focus:border-purple-300"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const trimmed = newCityNameInput.trim();
                                            if (!trimmed) return;
                                            const updatedCities = { ...customCities, [trimmed]: newCityFlagInput };
                                            const updatedDeleted = deletedCities.filter(c => c.toLowerCase() !== trimmed.toLowerCase());
                                            setCustomCities(updatedCities);
                                            setDeletedCities(updatedDeleted);
                                            if (dbRef && currentUser) {
                                                dbRef.ref("fahrplanData/customCities").set(updatedCities).catch(err => console.error(err));
                                                dbRef.ref("fahrplanData/deletedCities").set(updatedDeleted).catch(err => console.error(err));
                                            }
                                            setNewCityNameInput('');
                                        }}
                                        className="btn-pop-purple h-11 px-4 text-xs font-bold whitespace-nowrap cursor-pointer"
                                    >
                                        + Neu
                                    </button>
                                </div>
                                <div className="relative">
                                    <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-purple-300/70"></i>
                                    <input
                                        type="text"
                                        placeholder="Stadt suchen..."
                                        value={citySearch}
                                        onChange={(e) => setCitySearch(e.target.value)}
                                        className="w-full h-11 pl-9 pr-3 text-xs text-white bg-white/10 border border-white/20 rounded-xl outline-none placeholder:text-gray-400 focus:border-purple-300"
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-0.5 max-h-[50vh]">
                                {allKnownCities.filter(c => c.name.toLowerCase().includes(citySearch.toLowerCase())).slice(0, 150).map(city => (
                                    <div key={city.name} className="flex items-center justify-between p-2.5 px-3.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 transition-all">
                                        <div className="flex items-center gap-3 min-w-0 flex-1">
                                            {renamingCity === city.name ? (
                                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                                    <FlagInputPicker flagValue={renameCityFlag} onSelectFlag={(f) => setRenameCityFlag(f)} />
                                                    <input
                                                        type="text"
                                                        autoFocus
                                                        value={renameCityInput}
                                                        onChange={(e) => setRenameCityInput(e.target.value)}
                                                        className="flex-1 min-w-0 h-9 px-2.5 text-xs text-white bg-white/15 border border-purple-300 rounded-xl outline-none"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const trimmed = renameCityInput.trim();
                                                            if (!trimmed) { setRenamingCity(null); return; }
                                                            const updatedCities = { ...customCities };
                                                            delete updatedCities[city.name];
                                                            updatedCities[trimmed] = renameCityFlag;
                                                            let updatedDeleted = [...deletedCities];
                                                            if (trimmed !== city.name && !updatedDeleted.includes(city.name)) updatedDeleted.push(city.name);
                                                            updatedDeleted = updatedDeleted.filter(c => c.toLowerCase() !== trimmed.toLowerCase());
                                                            setCustomCities(updatedCities);
                                                            setDeletedCities(updatedDeleted);
                                                            if (dbRef && currentUser) {
                                                                dbRef.ref("fahrplanData/customCities").set(updatedCities).catch(err => console.error(err));
                                                                dbRef.ref("fahrplanData/deletedCities").set(updatedDeleted).catch(err => console.error(err));
                                                            }
                                                            setRenamingCity(null);
                                                        }}
                                                        className="h-9 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                                                    >✓</button>
                                                    <button type="button" onClick={() => setRenamingCity(null)} className="h-9 px-3 bg-white/10 hover:bg-white/20 text-gray-200 rounded-xl text-xs font-bold cursor-pointer">✕</button>
                                                </div>
                                            ) : (
                                                <>
                                                    <span className="text-2xl flex-shrink-0">{city.flag}</span>
                                                    <span className="text-white font-['Outfit'] font-bold text-sm truncate">{city.name}</span>
                                                </>
                                            )}
                                        </div>
                                        {renamingCity !== city.name && (
                                            <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                                                <button
                                                    type="button"
                                                    onClick={() => { setRenamingCity(city.name); setRenameCityInput(city.name); setRenameCityFlag(city.flag); }}
                                                    className="px-2.5 py-1.5 bg-white/[0.08] hover:bg-amber-500/30 text-amber-200 hover:text-white border border-white/15 rounded-xl text-[11px] font-bold cursor-pointer"
                                                >✏️ Bearbeiten</button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const updatedCities = { ...customCities };
                                                        delete updatedCities[city.name];
                                                        const updatedDeleted = deletedCities.includes(city.name) ? deletedCities : [...deletedCities, city.name];
                                                        setCustomCities(updatedCities);
                                                        setDeletedCities(updatedDeleted);
                                                        if (dbRef && currentUser) {
                                                            dbRef.ref("fahrplanData/customCities").set(updatedCities).catch(err => console.error(err));
                                                            dbRef.ref("fahrplanData/deletedCities").set(updatedDeleted).catch(err => console.error(err));
                                                        }
                                                    }}
                                                    className="w-8 h-8 bg-rose-500/20 hover:bg-rose-600/60 text-rose-200 hover:text-white border border-rose-400/30 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center"
                                                    title="Stadt löschen"
                                                >🗑️</button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-end px-5 sm:px-6 py-3 border-t border-white/10 bg-black/30 rounded-b-[22px]">
                            <button type="button" onClick={() => setShowCityManager(false)} className="btn-pop-purple text-sm px-6 py-1.5 font-bold cursor-pointer">Fertig</button>
                        </div>
                    </div>
                </div>
            )}

            {showCompanyManager && (
                <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-4 z-[9999999]">
                    <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => setShowCompanyManager(false)}></div>
                    <div className="relative isolate w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[22px] text-gray-100" style={{ animation: 'popupScaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) backwards' }}>
                        {/* Liquid Glass Hintergrund & Rahmen */}
                        <div
                            className="absolute inset-0 -z-10 rounded-[22px] pointer-events-none"
                            style={{
                                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, rgba(126, 34, 206, 0.18) 50%, rgba(14, 16, 26, 0.78) 100%)',
                                backdropFilter: 'blur(26px) saturate(180%)',
                                WebkitBackdropFilter: 'blur(26px) saturate(180%)',
                                border: '1px solid rgba(255, 255, 255, 0.26)',
                                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(255, 255, 255, 0.08)'
                            }}
                        ></div>
                        <div className="absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"></div>

                        {/* Header */}
                        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-white/10 bg-white/[0.02] rounded-t-[22px]">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-400/30 flex items-center justify-center text-lg shadow-inner">🏢</div>
                                <div>
                                    <h3 className="text-lg font-black font-['Outfit'] text-white tracking-wide">Firmen & Logos verwalten</h3>
                                    <p className="text-[11px] text-purple-200/80 font-medium">{allKnownCompanies.length} Firmen • Hinzufügen, umbenennen & Logos zuweisen</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setShowCompanyManager(false)} className="w-8 h-8 rounded-full text-gray-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-hidden flex flex-col px-5 sm:px-6 py-4 space-y-3">
                            {/* Neue Firma + Suche in einer cleanen Glas-Box */}
                            <div className="rounded-2xl p-3 bg-white/[0.07] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="+ Neue Firma anlegen..."
                                        value={newCompanyNameInput}
                                        onChange={(e) => setNewCompanyNameInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                const trimmed = newCompanyNameInput.trim();
                                                if (!trimmed) return;
                                                if (!allKnownCompanies.includes(trimmed)) {
                                                    const updated = [...customCompanies, trimmed];
                                                    setCustomCompanies(updated);
                                                    if (dbRef && currentUser) dbRef.ref("fahrplanData/customCompanies").set(updated).catch(err => console.error(err));
                                                }
                                                setNewCompanyNameInput('');
                                            }
                                        }}
                                        className="flex-1 h-10 px-3 text-xs text-white bg-white/10 border border-white/20 rounded-xl outline-none transition-all placeholder:text-gray-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] focus:border-purple-300 focus:bg-white/15"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const trimmed = newCompanyNameInput.trim();
                                            if (!trimmed) return;
                                            if (!allKnownCompanies.includes(trimmed)) {
                                                const updated = [...customCompanies, trimmed];
                                                setCustomCompanies(updated);
                                                if (dbRef && currentUser) dbRef.ref("fahrplanData/customCompanies").set(updated).catch(err => console.error(err));
                                            }
                                            setNewCompanyNameInput('');
                                        }}
                                        className="btn-pop-purple h-10 px-4 text-xs font-bold whitespace-nowrap cursor-pointer"
                                    >
                                        + Neu
                                    </button>
                                </div>
                                <div className="relative">
                                    <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-purple-300/70"></i>
                                    <input
                                        type="text"
                                        placeholder="Firma suchen..."
                                        value={companySearch}
                                        onChange={(e) => setCompanySearch(e.target.value)}
                                        className="w-full h-10 pl-9 pr-3 text-xs text-white bg-white/10 border border-white/20 rounded-xl outline-none transition-all placeholder:text-gray-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] focus:border-purple-300 focus:bg-white/15"
                                    />
                                </div>
                            </div>

                            {/* Firmenliste */}
                            <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-0.5 max-h-[50vh]">
                                {allKnownCompanies.filter(c => c.toLowerCase().includes(companySearch.toLowerCase())).map(comp => (
                                    <div key={comp} className="flex items-center justify-between p-2.5 px-3.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 hover:border-purple-300/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all">
                                        <div className="flex items-center gap-3 min-w-0 flex-1">
                                            {companyLogos[comp] ? (
                                                <div className="w-14 h-9 rounded-xl bg-black/35 border border-white/15 p-1 flex items-center justify-center flex-shrink-0">
                                                    <img src={resolveMediaUrl(companyLogos[comp])} alt={comp} className="max-h-full max-w-full object-contain drop-shadow" />
                                                </div>
                                            ) : (
                                                <div className="w-14 h-9 bg-white/[0.04] rounded-xl border border-dashed border-white/15 flex items-center justify-center text-[10px] font-semibold text-gray-400 flex-shrink-0">Kein Logo</div>
                                            )}
                                            {renamingCompany === comp ? (
                                                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                                    <input
                                                        type="text"
                                                        autoFocus
                                                        value={renameCompanyInput}
                                                        onChange={(e) => setRenameCompanyInput(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') renameCompany(comp, renameCompanyInput);
                                                            if (e.key === 'Escape') { setRenamingCompany(null); setRenameCompanyInput(''); }
                                                        }}
                                                        className="flex-1 min-w-0 h-8 px-2.5 text-xs text-white bg-white/15 border border-purple-300 rounded-xl outline-none"
                                                    />
                                                    <button type="button" onClick={() => renameCompany(comp, renameCompanyInput)} className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all">✓</button>
                                                    <button type="button" onClick={() => { setRenamingCompany(null); setRenameCompanyInput(''); }} className="h-8 px-2.5 bg-white/10 hover:bg-white/20 text-gray-200 rounded-xl text-xs font-bold cursor-pointer transition-all">✕</button>
                                                </div>
                                            ) : (
                                                <span className="text-white font-['Outfit'] font-bold text-sm truncate">{comp}</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                                            {renamingCompany !== comp && (
                                                <button type="button" onClick={() => { setRenamingCompany(comp); setRenameCompanyInput(comp); }} className="px-2.5 py-1.5 bg-white/[0.08] hover:bg-amber-500/30 text-amber-200 hover:text-white border border-white/15 hover:border-amber-400/50 rounded-xl text-[11px] font-bold cursor-pointer transition-all" title="Namen ändern">✏️ Umbenennen</button>
                                            )}
                                            <button type="button" onClick={() => setEditingCompanyLogo(comp)} className="px-3 py-1.5 bg-purple-500/25 hover:bg-purple-500/45 text-purple-100 hover:text-white border border-purple-400/35 hover:border-purple-300 rounded-xl text-[11px] font-bold cursor-pointer transition-all">{companyLogos[comp] ? 'Logo ändern' : '+ Logo'}</button>
                                            {companyLogos[comp] && (
                                                <button type="button" onClick={() => removeCompanyLogo(comp)} className="px-2.5 py-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 hover:text-white border border-rose-400/30 rounded-xl text-[11px] font-bold cursor-pointer transition-all" title="Logo entfernen">🗑️ Logo</button>
                                            )}
                                            {renamingCompany !== comp && (
                                                <button type="button" onClick={() => setConfirmDialog({ isOpen: true, title: 'Firma löschen', message: `Möchtest du die Firma "${comp}" wirklich löschen? Sie wird aus allen Tageskacheln entfernt.`, onConfirm: () => deleteCompany(comp) })} className="w-8 h-8 bg-rose-500/20 hover:bg-rose-600/60 text-rose-200 hover:text-white border border-rose-400/30 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center justify-center" title="Firma komplett löschen">🗑️</button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end px-5 sm:px-6 py-3 border-t border-white/10 bg-black/30 rounded-b-[22px]">
                            <button type="button" onClick={() => setShowCompanyManager(false)} className="btn-pop-purple text-sm px-6 py-1.5 font-bold cursor-pointer">Fertig</button>
                        </div>
                    </div>
                </div>
            )}

            {editingCompanyLogo && (
                <div className="fixed inset-0 flex items-center justify-center p-4 z-[99999999]">
                    <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setEditingCompanyLogo(null)}></div>
                    <div className="relative isolate w-full max-w-md flex flex-col rounded-[22px] text-gray-100" style={{ animation: 'popupScaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) backwards' }}>
                        <div
                            className="absolute inset-0 -z-10 rounded-[22px] pointer-events-none"
                            style={{
                                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, rgba(126, 34, 206, 0.18) 50%, rgba(14, 16, 26, 0.84) 100%)',
                                backdropFilter: 'blur(26px) saturate(180%)',
                                WebkitBackdropFilter: 'blur(26px) saturate(180%)',
                                border: '1px solid rgba(255, 255, 255, 0.26)',
                                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(255, 255, 255, 0.08)'
                            }}
                        ></div>
                        <div className="absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"></div>

                        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-white/[0.02] rounded-t-[22px]">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-400/30 flex items-center justify-center text-base">🖼️</div>
                                <h3 className="text-base font-black font-['Outfit'] text-white tracking-wide truncate">Logo für {editingCompanyLogo}</h3>
                            </div>
                            <button type="button" onClick={() => setEditingCompanyLogo(null)} className="w-8 h-8 rounded-full text-gray-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>

                        <div className="p-5 space-y-3.5">
                            <div className="rounded-2xl p-3.5 bg-white/[0.07] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] space-y-3">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-300 mb-1.5">Bild-URL oder Pfad (/Bilder/...)</label>
                                    <input type="text" id="companyUrlInput" defaultValue={companyLogos[editingCompanyLogo] || ''} className="w-full h-10 px-3 text-xs text-white bg-white/10 border border-white/20 rounded-xl outline-none transition-all placeholder:text-gray-400 focus:border-purple-300 focus:bg-white/15" placeholder="/Bilder/logo.png oder https://..." />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-300 mb-1.5">Oder direkt aus Galerie wählen</label>
                                    <button type="button" onClick={() => { setGalleryTarget('companyLogo'); setGallerySearch(''); setShowGalleryModal(true); }} className="w-full py-2.5 bg-gradient-to-r from-[#0e7490] to-[#155e75] hover:from-[#0891b2] hover:to-[#0e7490] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-[#22d3ee]/70 shadow cursor-pointer transition-all">🖼️ Galerie öffnen</button>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between px-5 py-3 border-t border-white/10 bg-black/30 rounded-b-[22px]">
                            {companyLogos[editingCompanyLogo] ? (
                                <button type="button" onClick={() => { removeCompanyLogo(editingCompanyLogo); setEditingCompanyLogo(null); }} className="text-xs text-rose-400 hover:text-rose-300 font-bold cursor-pointer flex items-center gap-1"><i className="fas fa-trash"></i> Entfernen</button>
                            ) : <div></div>}
                            <div className="flex gap-2 ml-auto">
                                <button type="button" onClick={() => setEditingCompanyLogo(null)} className="btn-pop-ghost text-xs px-4 py-1.5 font-bold cursor-pointer">Abbrechen</button>
                                <button type="button" onClick={() => { const val = document.getElementById('companyUrlInput')?.value || ''; if (val) { const updated = { ...companyLogos, [editingCompanyLogo]: val }; setCompanyLogos(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/companyLogos").set(updated).catch(err => console.error(err)); } setEditingCompanyLogo(null); }} className="btn-pop-purple text-xs px-5 py-1.5 font-bold cursor-pointer">Speichern</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showCompanyGallery && editingCompanyLogo && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-[999999999]">
                    <div className="liquid-glass-card eurovision-popup w-full max-w-3xl p-6 space-y-4 border border-cyan-500/50 shadow-2xl max-h-[85vh] flex flex-col">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <h3 className="text-lg font-black text-white uppercase">Logo wählen für: {editingCompanyLogo}</h3>
                            <button onClick={() => setShowCompanyGallery(false)} className="text-gray-400 hover:text-white w-8 h-8 flex items-center justify-center cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>
                        <input type="text" placeholder="Bild suchen..." value={companyGallerySearch} onChange={(e) => setCompanyGallerySearch(e.target.value)} className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-cyan-400" />
                        <div className="flex-grow overflow-y-auto no-scrollbar pr-1">
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                {GALLERY_IMAGES.filter(fn => fn.toLowerCase().includes(companyGallerySearch.toLowerCase())).map((fileName) => (
                                    <button key={fileName} type="button" onClick={() => { const logoUrl = `/Bilder/${fileName}`; const updated = { ...companyLogos, [editingCompanyLogo]: logoUrl }; setCompanyLogos(updated); if (dbRef && currentUser) dbRef.ref("fahrplanData/companyLogos").set(updated).catch(err => console.error(err)); setShowCompanyGallery(false); setEditingCompanyLogo(null); }}
                                        className="group liquid-glass-inner rounded-xl border border-white/10 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all p-1 flex flex-col items-center gap-0.5 cursor-pointer">
                                        <div className="w-full h-16 flex items-center justify-center overflow-hidden rounded-lg bg-black/40">
                                            <img src={resolveMediaUrl(`/Bilder/${fileName}`)} alt={fileName} className="max-h-full max-w-full object-contain drop-shadow group-hover:scale-105 transition-transform" onError={(e) => { e.target.style.opacity = '0.25'; }} />
                                        </div>
                                        <span className="text-[8px] text-gray-400 truncate w-full text-center font-mono">{fileName}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-end pt-2 border-t border-white/10"><button onClick={() => setShowCompanyGallery(false)} className="btn-pop-ghost px-5 py-2 text-xs font-bold cursor-pointer">Schließen</button></div>
                    </div>
                </div>
            )}

            {editingSeasonData && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[9999999]">
                    <div className="liquid-glass-card eurovision-popup w-full max-w-lg p-6 sm:p-8 space-y-5 border border-purple-500/40 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <h3 className="text-xl font-black text-white uppercase flex items-center gap-2"><span>{editingSeasonData.emoji}</span> {editingSeasonData.name} – Urlaub bearbeiten</h3>
                            <button onClick={() => setEditingSeasonData(null)} className="text-gray-400 hover:text-white w-8 h-8 flex items-center justify-center cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>
                        <div className="space-y-4 text-xs">
                            <div>
                                <label className="text-gray-300 font-bold uppercase block mb-1">Zeitraum (Wann)</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <div><span className="text-[10px] text-gray-400 block mb-0.5">Von Datum:</span><input type="date" value={editingSeasonData.startDate || ''} onChange={(e) => setEditingSeasonData({ ...editingSeasonData, startDate: e.target.value })} className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-purple-400" /></div>
                                    <div><span className="text-[10px] text-gray-400 block mb-0.5">Bis Datum:</span><input type="date" value={editingSeasonData.endDate || ''} onChange={(e) => setEditingSeasonData({ ...editingSeasonData, endDate: e.target.value })} className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-purple-400" /></div>
                                </div>
                                <span className="text-[11px] text-purple-300 font-bold block mt-1">Automatische Dauer: {calculateAutoDuration(editingSeasonData.startDate, editingSeasonData.endDate)}</span>
                            </div>
                            <div><label className="text-gray-300 font-bold uppercase block mb-1">Ort / Reiseziel (Wo)</label><input type="text" value={editingSeasonData.location || ''} onChange={(e) => setEditingSeasonData({ ...editingSeasonData, location: e.target.value })} className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-purple-400" placeholder="Reiseziel eintragen..." /></div>
                            
                            <div>
                                <label className="text-gray-300 font-bold uppercase block mb-1">Hintergrund-Bild URL (oder /Bilder/datei.jpg)</label>
                                <div className="flex gap-2">
                                    <input type="text" value={seasonalBgImages[editingSeasonData.id] || ''} onChange={(e) => { const updatedBgs = { ...seasonalBgImages, [editingSeasonData.id]: e.target.value }; setSeasonalBgImages(updatedBgs); }} className="flex-1 p-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-purple-400" placeholder="/Bilder/... oder https://..." />
                                    <button type="button" onClick={() => { setGalleryTarget('seasonalBg'); setGallerySearch(''); setShowGalleryModal(true); }} className="px-3 py-2 bg-gradient-to-r from-[#0e7490] to-[#155e75] text-white rounded-xl text-[10px] font-bold whitespace-nowrap shadow border border-[#22d3ee] cursor-pointer">🖼️ Galerie</button>
                                </div>
                            </div>

                            <div>
                                <label className="text-gray-300 font-bold uppercase block mb-1.5">Wem gehört der Urlaub?</label>
                                {editingSeasonData.id === 'sommer' || editingSeasonData.id === 'winter' ? (
                                    <div className="grid grid-cols-2 gap-3 bg-black/40 p-3 rounded-2xl border border-white/5">
                                        <div className="space-y-1 text-center">
                                            <span className="text-[11px] font-bold text-gray-300 block">1. Hälfte</span>
                                            <div className="flex gap-2">
                                                <button type="button" onClick={() => setEditingSeasonData({ ...editingSeasonData, badgeFirst: 'T' })} className={`flex-1 p-2 rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer ${editingSeasonData.badgeFirst === 'T' ? 'border-purple-400 bg-purple-900/60 ring-2 ring-purple-500/50' : 'border-white/10 opacity-50'}`}><img src={resolveMediaUrl(badgeImages.badge1)} alt="Tabi" className="h-5 object-contain" /><span className="font-bold text-xs">Tabi</span></button>
                                                <button type="button" onClick={() => setEditingSeasonData({ ...editingSeasonData, badgeFirst: 'P' })} className={`flex-1 p-2 rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer ${editingSeasonData.badgeFirst === 'P' ? 'border-indigo-400 bg-indigo-900/60 ring-2 ring-indigo-500/50' : 'border-white/10 opacity-50'}`}><img src={resolveMediaUrl(badgeImages.badge2)} alt="Poki" className="h-5 object-contain" /><span className="font-bold text-xs">Poki</span></button>
                                            </div>
                                        </div>
                                        <div className="space-y-1 text-center">
                                            <span className="text-[11px] font-bold text-gray-300 block">2. Hälfte</span>
                                            <div className="flex gap-2">
                                                <button type="button" onClick={() => setEditingSeasonData({ ...editingSeasonData, badgeSecond: 'T' })} className={`flex-1 p-2 rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer ${editingSeasonData.badgeSecond === 'T' ? 'border-purple-400 bg-purple-900/60 ring-2 ring-purple-500/50' : 'border-white/10 opacity-50'}`}><img src={resolveMediaUrl(badgeImages.badge1)} alt="Tabi" className="h-5 object-contain" /><span className="font-bold text-xs">Tabi</span></button>
                                                <button type="button" onClick={() => setEditingSeasonData({ ...editingSeasonData, badgeSecond: 'P' })} className={`flex-1 p-2 rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer ${editingSeasonData.badgeSecond === 'P' ? 'border-indigo-400 bg-indigo-900/60 ring-2 ring-indigo-500/50' : 'border-white/10 opacity-50'}`}><img src={resolveMediaUrl(badgeImages.badge2)} alt="Poki" className="h-5 object-contain" /><span className="font-bold text-xs">Poki</span></button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex gap-3">
                                        <button type="button" onClick={() => setEditingSeasonData({ ...editingSeasonData, badgeChoice: 'T' })} className={`flex-1 p-3 rounded-2xl border flex items-center justify-center gap-2 cursor-pointer ${editingSeasonData.badgeChoice === 'T' ? 'border-purple-400 bg-purple-900/60 ring-2 ring-purple-500/50 shadow' : 'border-white/10 opacity-50'}`}><img src={resolveMediaUrl(badgeImages.badge1)} alt="Tabi" className="h-6 object-contain" /><span className="text-sm font-bold text-white">Tabi (T)</span></button>
                                        <button type="button" onClick={() => setEditingSeasonData({ ...editingSeasonData, badgeChoice: 'P' })} className={`flex-1 p-3 rounded-2xl border flex items-center justify-center gap-2 cursor-pointer ${editingSeasonData.badgeChoice === 'P' ? 'border-indigo-400 bg-indigo-900/60 ring-2 ring-indigo-500/50 shadow' : 'border-white/10 opacity-50'}`}><img src={resolveMediaUrl(badgeImages.badge2)} alt="Poki" className="h-6 object-contain" /><span className="text-sm font-bold text-white">Poki (P)</span></button>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                            <button onClick={() => setEditingSeasonData(null)} className="btn-pop-ghost px-5 py-2 text-xs font-bold cursor-pointer">Abbrechen</button>
                            <button onClick={() => { const updated = currentYearSeasonals.map(item => item.id === editingSeasonData.id ? { ...editingSeasonData } : item); const newSeasonalsMap = { ...seasonalVacations, [activeYear]: updated }; setSeasonalVacations(newSeasonalsMap); saveToFirebase(store, companyLogos, stickersByYear, badgeImages, ingameVacations, yearImages, newSeasonalsMap, infoBoardBlocks, seasonalBgImages, customCompanies); setEditingSeasonData(null); }} className="btn-pop-purple px-6 py-2 text-xs font-bold cursor-pointer">Speichern</button>
                        </div>
                    </div>
                </div>
            )}

            {showJanuarOvertimeModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[9999999]">
                    <div className="eurovision-popup w-full max-w-sm p-6 space-y-4">
                        <h3 className="text-lg font-black text-white uppercase">Start-Überstunden Januar</h3>
                        <p className="text-xs text-gray-400">Format: HH:MM:SS oder -HH:MM:SS</p>
                        <input type="text" value={januarOvertimeInput} onChange={(e) => setJanuarOvertimeInput(e.target.value)} className="w-full p-3 text-center text-xl font-spartan font-black text-white bg-black/40 border border-purple-500/40 rounded-xl outline-none" placeholder="00:00:00" />
                        <div className="flex justify-end gap-2 pt-2">
                            <button onClick={() => setShowJanuarOvertimeModal(false)} className="btn-pop-ghost px-4 py-2 text-xs font-bold cursor-pointer">Abbrechen</button>
                            <button onClick={() => { const newStore = JSON.parse(JSON.stringify(store)); if (!newStore[activeYear][0]) newStore[activeYear][0] = {}; newStore[activeYear][0].vormonatUeberstunden = januarOvertimeInput; setStore(newStore); saveSingleMonthField(activeYear, 0, 'vormonatUeberstunden', januarOvertimeInput); setShowJanuarOvertimeModal(false); }} className="btn-pop-purple px-5 py-2 text-xs font-bold cursor-pointer">Speichern</button>
                        </div>
                    </div>
                </div>
            )}

            {showVacationModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[999999]">
                    <div className="eurovision-popup w-full max-w-lg p-6 space-y-5">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <h3 className="text-xl font-black text-white uppercase flex items-center gap-2"><span>🌴</span> Sperrzeiten & Urlaube eintragen</h3>
                            <button onClick={() => setShowVacationModal(false)} className="text-gray-400 hover:text-white w-7 h-7 flex items-center justify-center cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>
                        <div className="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                            <span className="text-xs uppercase font-extrabold text-purple-300">Neuen Zeitraum anlegen</span>
                            <input type="text" placeholder="Bezeichnung (z.B. Tabi Urlaub, Poki Prüfung)" value={vacationForm.title} onChange={(e) => setVacationForm({ ...vacationForm, title: e.target.value })} className="w-full p-2.5 text-xs text-white" />
                            <div className="grid grid-cols-2 gap-2">
                                <div><label className="text-[10px] text-gray-400 block mb-1">Von Datum</label><input type="date" value={vacationForm.start} onChange={(e) => setVacationForm({ ...vacationForm, start: e.target.value })} className="w-full p-2 text-xs text-white" /></div>
                                <div><label className="text-[10px] text-gray-400 block mb-1">Bis Datum</label><input type="date" value={vacationForm.end} onChange={(e) => setVacationForm({ ...vacationForm, end: e.target.value })} className="w-full p-2 text-xs text-white" /></div>
                            </div>
                            <button type="button" onClick={() => { if (!vacationForm.start || !vacationForm.end) return; const updated = [...ingameVacations, { id: Date.now(), ...vacationForm }]; setIngameVacations(updated); saveToFirebase(store, companyLogos, stickersByYear, badgeImages, updated); setVacationForm({ title: '', start: '', end: '' }); }} className="w-full py-2 btn-pop-purple text-xs font-bold cursor-pointer">+ Eintragen</button>
                        </div>
                        <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar">
                            <span className="text-xs uppercase font-extrabold text-gray-400">Aktuelle Sperrzeiten</span>
                            {ingameVacations.length > 0 ? ingameVacations.map((v, i) => (
                                <div key={v.id || i} className="flex justify-between items-center bg-black/40 p-2.5 px-3 rounded-xl border border-white/10 text-xs">
                                    <div><span className="text-white font-bold block">{v.title || 'Urlaub'}</span><span className="text-gray-400 text-[10px]">{v.start} bis {v.end}</span></div>
                                    <button type="button" onClick={() => { const updated = ingameVacations.filter((_, idx) => idx !== i); setIngameVacations(updated); saveToFirebase(store, companyLogos, stickersByYear, badgeImages, updated); }} className="px-2.5 py-1 bg-red-900/80 hover:bg-red-700 text-white rounded-lg text-xs font-bold cursor-pointer">Löschen</button>
                                </div>
                            )) : (<div className="text-xs text-gray-500 text-center py-2">Keine Sperrzeiten eingetragen</div>)}
                        </div>
                        <div className="flex justify-end pt-2 border-t border-white/10"><button onClick={() => setShowVacationModal(false)} className="btn-pop-ghost px-5 py-2 text-xs font-bold cursor-pointer">Schließen</button></div>
                    </div>
                </div>
            )}

            {activeModal === 'yearImageModal' && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-[999999]">
                    <div className="eurovision-popup w-full max-w-md p-6 space-y-4">
                        <h3 className="text-lg font-black text-white uppercase">Jahresbild für {activeYear}</h3>
                        <div>
                            <label className="block text-xs text-gray-300 mb-1 font-bold">Bild-URL (oder /Bilder/datei.jpg)</label>
                            <div className="flex gap-2">
                                <input type="text" defaultValue={yearImages[activeYear] || ''} id="tempYearImgInput" placeholder="/Bilder/... oder https://..." className="flex-1 p-2.5 text-xs text-white" />
                                <button type="button" onClick={() => { setGalleryTarget('yearImage'); setGallerySearch(''); setShowGalleryModal(true); }} className="px-3 py-2 bg-gradient-to-r from-[#0e7490] to-[#155e75] text-white rounded-lg text-[10px] font-bold whitespace-nowrap shadow border border-[#22d3ee] cursor-pointer">🖼️ Galerie</button>
                            </div>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-white/10">
                            {yearImages[activeYear] && (<button type="button" onClick={() => { const updated = { ...yearImages }; delete updated[activeYear]; setYearImages(updated); saveToFirebase(store, companyLogos, stickersByYear, badgeImages, ingameVacations, updated); setActiveModal(null); }} className="text-xs text-red-400 hover:text-red-300 font-bold underline cursor-pointer">Bild entfernen</button>)}
                            <div className="flex gap-2 ml-auto">
                                <button onClick={() => setActiveModal(null)} className="btn-pop-ghost text-xs px-4 py-2 font-bold cursor-pointer">Abbrechen</button>
                                <button onClick={async () => { const urlVal = document.getElementById('tempYearImgInput')?.value || ''; const updated = { ...yearImages, [activeYear]: urlVal }; setYearImages(updated); saveToFirebase(store, companyLogos, stickersByYear, badgeImages, ingameVacations, updated); setActiveModal(null); }} className="btn-pop-purple text-xs px-5 py-2 font-bold cursor-pointer">Speichern</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {convoyDetailsData && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[999999]">
                    <div className="eurovision-popup w-full max-w-2xl p-6 sm:p-8 border border-pink-500/50 space-y-5 relative">
                        <div className="flex justify-between items-center pb-4 border-b border-white/10">
                            <div className="flex items-center gap-2"><span className="text-2xl">🚛</span><div><h3 className="text-2xl font-black font-['Outfit'] text-pink-200 uppercase">Convoy Event Details</h3><p className="text-xs text-gray-300">Datum: {convoyDetailsData.date} | Strecke: {convoyDetailsData.startCity || '-'} ➔ {convoyDetailsData.destCity || '-'}</p></div></div>
                            <button onClick={() => setConvoyDetailsData(null)} className="text-gray-400 hover:text-white w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="bg-white/5 p-3 rounded-xl border border-white/10"><span className="text-gray-400 font-bold block text-[10px] uppercase">Server</span><span className="text-white font-extrabold text-sm">{convoyDetailsData.convoyServer || '-'}</span></div>
                            <div className="bg-white/5 p-3 rounded-xl border border-white/10"><span className="text-gray-400 font-bold block text-[10px] uppercase">Abfahrt</span><span className="text-white font-extrabold text-sm">{convoyDetailsData.convoyDeparture || '-'}</span></div>
                        </div>
                        {convoyDetailsData.convoyRouteImg && (<div className="w-full rounded-xl overflow-hidden border border-white/10 bg-black/50 p-2"><img src={resolveMediaUrl(convoyDetailsData.convoyRouteImg)} alt="Convoy Route" className="w-full max-h-60 object-contain mx-auto" /></div>)}
                        {convoyDetailsData.convoyUrl && (() => {
                            const m = convoyDetailsData.convoyUrl.match(/\/events\/(\d+)/);
                            const evId = m ? m[1] : null;
                            return (
                                <div className="p-4 rounded-2xl border border-pink-500/30 bg-pink-950/30 space-y-2">
                                    <div className="flex items-center gap-2 text-pink-200 font-black text-sm"><span>🎉</span><span>TruckersMP Event</span>{evId && <span className="text-[10px] font-mono bg-pink-900/80 px-2 py-0.5 rounded border border-pink-500/40">#{evId}</span>}</div>
                                    <p className="text-[11px] text-gray-300 leading-relaxed">Klicke unten, um das Event auf TruckersMP zu öffnen. Der Link führt direkt zur Event-Seite mit allen Details, Regeln und Slot-Buchungen.</p>
                                </div>
                            );
                        })()}
                        <div className="pt-3 border-t border-white/10 flex justify-between items-center">
                            {convoyDetailsData.convoyUrl ? (<a href={convoyDetailsData.convoyUrl} target="_blank" rel="noopener noreferrer" className="btn-pop-purple px-6 py-2 text-xs font-bold inline-flex items-center gap-2"><span>🚛</span> Auf TruckersMP öffnen <i className="fas fa-external-link-alt text-[10px]"></i></a>) : <div></div>}
                            <button onClick={() => setConvoyDetailsData(null)} className="btn-pop-ghost text-xs px-5 py-2 font-bold cursor-pointer">Schließen</button>
                        </div>
                    </div>
                </div>
            )}

            {activeModal === 'editFahrt' && (
                <EditDayModal
                    initialForm={editDayForm}
                    companyLogos={companyLogos}
                    allKnownCompanies={allKnownCompanies}
                    allKnownCities={allKnownCities}
                    badgeImages={badgeImages}
                    onSaveBadges={(updatedBadges) => {
                        setBadgeImages(updatedBadges);
                        localStorage.setItem("grumpany_badge1", updatedBadges.badge1);
                        localStorage.setItem("grumpany_badge2", updatedBadges.badge2);
                        saveToFirebase(store, companyLogos, stickersByYear, updatedBadges);
                    }}
                    onClose={() => setActiveModal(null)}
                    onSave={saveDayModal}
                    onDelete={deleteDayEntry}
                />
            )}

            {activeModal === 'bannerModal' && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 z-[9999999]">
                    <div className="eurovision-popup w-full max-w-md max-h-[calc(100vh-120px)] overflow-y-auto space-y-3 liquid-glass-card border border-purple-500/30 p-4 sm:p-5">
                        <div className="flex items-center justify-between pb-2 border-b border-white/10">
                            <div className="flex items-center gap-2"><span className="text-lg">🖼️</span><h3 className="text-sm font-black font-spartan text-white uppercase tracking-wider">{bannerTarget.bannerId ? "Banner bearbeiten" : "Neues Banner eintragen"}</h3></div>
                            <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-white w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"><i className="fas fa-times text-xs"></i></button>
                        </div>
                        <div className="space-y-2.5 text-xs">
                            <div className="flex items-center justify-between bg-red-950/30 p-2 rounded-xl border border-red-500/30">
                                <label htmlFor="promodsStrikeCheck" className="text-xs font-black text-red-300 flex items-center gap-1.5 cursor-pointer">
                                    <span>🚨</span> ProMods Streik
                                </label>
                                <input
                                    type="checkbox"
                                    id="promodsStrikeCheck"
                                    checked={(bannerForm.text || '').toLowerCase().includes('promods streik')}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setBannerForm({
                                                ...bannerForm,
                                                text: 'Promods Streik',
                                                color: '#7f1d1d'
                                            });
                                        } else {
                                            setBannerForm({
                                                ...bannerForm,
                                                text: ''
                                            });
                                        }
                                    }}
                                    className="w-4 h-4 rounded text-red-600 cursor-pointer"
                                />
                            </div>
                            <div><label className="block text-gray-400 text-[9px] font-bold uppercase mb-1">Banner-Text</label><input type="text" value={bannerForm.text} onChange={(e) => setBannerForm({ ...bannerForm, text: e.target.value })} className="w-full p-2 text-white font-bold bg-white/5 border border-white/10 rounded-xl" placeholder="Text eingeben..." /></div>
                            <div className="grid grid-cols-2 gap-2">
                                <div><label className="block text-gray-400 text-[9px] font-bold uppercase mb-1">Schriftart</label><FontSelectPicker value={bannerForm.fontClass} onChange={(val) => setBannerForm({ ...bannerForm, fontClass: val })} /></div>
                                <div><label className="block text-gray-400 text-[9px] font-bold uppercase mb-1">Stärke</label><button type="button" onClick={() => setBannerForm({ ...bannerForm, isBold: !bannerForm.isBold })} className={`w-full py-1.5 rounded-xl font-extrabold transition-all border text-xs cursor-pointer ${bannerForm.isBold ? 'bg-purple-600 text-white border-purple-400' : 'bg-white/5 text-gray-400 border-white/10'}`}>{bannerForm.isBold ? 'Fett' : 'Normal'}</button></div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-purple-300 text-[9px] font-bold uppercase mb-1">✨ Von Wochentag</label>
                                    <div className="liquid-glass-inner p-1 rounded-xl border border-white/10 flex flex-col gap-1 max-h-28 overflow-y-auto no-scrollbar">{WEEKDAYS.map((day, idx) => (<button key={idx} type="button" onClick={() => setBannerForm({ ...bannerForm, startDayIdx: idx })} className={`text-left px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${bannerForm.startDayIdx === idx ? 'bg-purple-600 text-white shadow' : 'text-gray-300 hover:bg-white/5'}`}>{day}</button>))}</div>
                                </div>
                                <div>
                                    <label className="block text-purple-300 text-[9px] font-bold uppercase mb-1">✨ Bis Wochentag</label>
                                    <div className="liquid-glass-inner p-1 rounded-xl border border-white/10 flex flex-col gap-1 max-h-28 overflow-y-auto no-scrollbar">{WEEKDAYS.map((day, idx) => (<button key={idx} type="button" onClick={() => setBannerForm({ ...bannerForm, endDayIdx: idx })} className={`text-left px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${bannerForm.endDayIdx === idx ? 'bg-purple-600 text-white shadow' : 'text-gray-300 hover:bg-white/5'}`}>{day}</button>))}</div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-400 text-[9px] font-bold uppercase mb-1">Banner-Farbe</label>
                                <div className="p-2 bg-black/40 border border-white/10 rounded-xl">
                                    <div className="grid grid-cols-10 gap-1">{GOOGLE_PALETTE_GRID.flatMap(row => row).map((colorHex, cIdx) => (<button key={cIdx} type="button" onClick={() => setBannerForm({ ...bannerForm, color: colorHex })} className={`w-full aspect-square rounded-full transition-transform hover:scale-125 border cursor-pointer ${bannerForm.color.toLowerCase() === colorHex.toLowerCase() ? 'border-white ring-2 ring-purple-500 scale-110' : 'border-black/30'}`} style={{ backgroundColor: colorHex }} />))}</div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-400 text-[9px] font-bold uppercase mb-1">Schriftfarbe</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button type="button" onClick={() => setBannerForm({ ...bannerForm, textColor: '#ffffff' })} className={`py-1.5 rounded-xl font-extrabold transition-all border text-xs cursor-pointer flex items-center justify-center gap-1.5 ${bannerForm.textColor === '#ffffff' ? 'bg-purple-700 text-white border-purple-400' : 'bg-white/5 text-gray-400 border-white/10'}`}><span className="w-3 h-3 rounded-full bg-white border border-gray-400"></span> Weiß</button>
                                    <button type="button" onClick={() => setBannerForm({ ...bannerForm, textColor: '#000000' })} className={`py-1.5 rounded-xl font-extrabold transition-all border text-xs cursor-pointer flex items-center justify-center gap-1.5 ${bannerForm.textColor === '#000000' ? 'bg-purple-700 text-white border-purple-400' : 'bg-white/5 text-gray-400 border-white/10'}`}><span className="w-3 h-3 rounded-full bg-black border border-gray-600"></span> Schwarz</button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-400 text-[9px] font-bold uppercase mb-1">Position</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button type="button" onClick={() => setBannerForm({ ...bannerForm, pos: 'top' })} className={`py-1.5 rounded-xl font-extrabold transition-all border text-xs cursor-pointer ${bannerForm.pos === 'top' ? 'bg-purple-700 text-white border-purple-400' : 'bg-white/5 text-gray-400 border-white/10'}`}>↑ Oben</button>
                                    <button type="button" onClick={() => setBannerForm({ ...bannerForm, pos: 'bottom' })} className={`py-1.5 rounded-xl font-extrabold transition-all border text-xs cursor-pointer ${bannerForm.pos === 'bottom' ? 'bg-purple-700 text-white border-purple-400' : 'bg-white/5 text-gray-400 border-white/10'}`}>↓ Unten</button>
                                </div>
                            </div>
                        </div>
                        <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                            {bannerTarget.bannerId ? (<button type="button" onClick={deleteBannerModal} className="px-3 py-1.5 bg-red-900/80 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer">Löschen</button>) : <div></div>}
                            <div className="flex gap-2"><button onClick={() => setActiveModal(null)} className="btn-pop-ghost text-xs px-3.5 py-1.5 font-bold cursor-pointer">Abbrechen</button><button onClick={saveBannerModal} className="btn-pop-purple font-bold text-xs px-5 py-1.5 cursor-pointer">Speichern</button></div>
                        </div>
                    </div>
                </div>
            )}

            {activeModal === 'addYear' && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
                    <div className="eurovision-popup w-full max-w-md p-6 space-y-4">
                        <h3 className="text-white font-bold text-xl uppercase">Neues Jahr hinzufügen</h3>
                        <input type="number" id="tempYearInput" className="w-full p-3 text-white font-mono text-xl font-bold" defaultValue="2027" />
                        <div className="flex justify-end gap-2">
                            <button onClick={()=>setActiveModal(null)} className="btn-pop-ghost text-xs px-4 py-2 cursor-pointer">Abbrechen</button>
                            <button onClick={async ()=>{ const y = parseInt(document.getElementById('tempYearInput').value); if(y){ if (!yearList.includes(y)) { const newYearList = [...yearList, y].sort((a,b)=>a-b); setYearList(newYearList); if (dbRef && currentUser) dbRef.ref("fahrplanData/yearList").set(newYearList); } const genData = generateCalendarYear(y); if (dbRef && currentUser) dbRef.ref(`fahrplanData/store/${y}`).set(genData); setStore(prev => ({ ...prev, [y]: genData })); setActiveModal(null); } }} className="btn-pop-purple text-xs px-5 py-2 cursor-pointer">Generieren</button>
                        </div>
                    </div>
                </div>
            )}

            {showGalleryModal && (
                <GalleryModal
                    target={galleryTarget}
                    search={gallerySearch}
                    setSearch={setGallerySearch}
                    images={Array.from(new Set([...GALLERY_IMAGES, ...customGalleryImages]))}
                    customImages={customGalleryImages}
                    onPick={handleGalleryPick}
                    onAddManual={handleGalleryAddManual}
                    onRename={(fn) => { setRenameGalleryTarget(fn); setRenameGalleryInput(fn); }}
                    onDeleteCustom={(fn) => { const u = customGalleryImages.filter(x => x !== fn); setCustomGalleryImages(u); if (dbRef && currentUser) dbRef.ref("fahrplanData/customGallery").set(u); }}
                    onBulkImport={() => { setShowBulkImportModal(true); setBulkImportText(''); }}
                    onClose={() => setShowGalleryModal(false)}
                />
            )}

            {false && showGalleryModal && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[9999999]">
                    <div className="liquid-glass-card eurovision-popup w-full max-w-4xl p-6 space-y-4 border border-cyan-500/50 shadow-2xl max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <div className="flex items-center gap-2"><span className="text-3xl">🖼️</span><div><h3 className="text-xl font-black text-white uppercase font-['Outfit']">Bilder-Galerie</h3><p className="text-xs text-cyan-300">Klick auf ein Bild → wird verwendet</p></div></div>
                            <button onClick={() => setShowGalleryModal(false)} className="text-gray-400 hover:text-white w-8 h-8 flex items-center justify-center cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>
                        <input type="text" placeholder="Bild suchen..." value={gallerySearch} onChange={(e) => setGallerySearch(e.target.value)} className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-cyan-400 text-sm" />
                        <div className="flex-grow overflow-y-auto no-scrollbar pr-1">
                            {(() => {
                                const searchLower = gallerySearch.toLowerCase();
                                const combinedList = Array.from(new Set([...GALLERY_IMAGES, ...customGalleryImages]));
                                const filtered = combinedList.filter(fn => fn.toLowerCase().includes(searchLower));
                                const isManualFile = gallerySearch.trim().length > 2 && !filtered.some(fn => fn.toLowerCase() === searchLower);
                                return (
                                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                        {filtered.map((fileName) => {
                                            const url = resolveMediaUrl(`/Bilder/${fileName}`);
                                            const isCustom = customGalleryImages.includes(fileName);
                                            return (
                                                <div key={fileName} className="relative group gallery-item">
                                                    <button type="button" onClick={() => {
                                                        if (galleryTarget === 'sticker') {
                                                            pushToUndo(stickersByYear);
                                                            const centerPos = getViewportCenterPos();
                                                            const newStickerObj = { id: 'stk_' + Date.now(), src: `/Bilder/${fileName}`, x: centerPos.x, y: centerPos.y, monthIdx: centerPos.monthIdx, offsetY: centerPos.offsetY, width: 300 };
                                                            const yearListStk = [...currentYearStickers, newStickerObj];
                                                            let newStickersMap = { ...stickersByYear, [activeYear]: yearListStk };
                                                            newStickersMap = syncStickerToAllYears(newStickersMap, newStickerObj);
                                                            setStickersByYear(newStickersMap);
                                                            if (dbRef && currentUser) dbRef.ref("fahrplanData/stickersByYear").set(newStickersMap).catch(err => console.error(err));
                                                        } else if (galleryTarget === 'monthImage') {
                                                            const inp = document.getElementById('tempMonthImgUrl');
                                                            if (inp) inp.value = `/Bilder/${fileName}`;
                                                        } else if (galleryTarget === 'monthBgImage') {
                                                            const inp = document.getElementById('tempMonthBgUrl');
                                                            if (inp) inp.value = `/Bilder/${fileName}`;
                                                        } else if (galleryTarget === 'yearImage') {
                                                            const inp = document.getElementById('tempYearImgInput');
                                                            if (inp) inp.value = `/Bilder/${fileName}`;
                                                        } else if (galleryTarget === 'seasonalBg') {
                                                            const updatedBgs = { ...seasonalBgImages, [editingSeasonData.id]: `/Bilder/${fileName}` };
                                                            setSeasonalBgImages(updatedBgs);
                                                        } else if (galleryTarget === 'companyLogo') {
                                                            const updated = { ...companyLogos, [editingCompanyLogo]: `/Bilder/${fileName}` };
                                                            setCompanyLogos(updated);
                                                            if (dbRef && currentUser) dbRef.ref("fahrplanData/companyLogos").set(updated).catch(err => console.error(err));
                                                            setShowGalleryModal(false);
                                                            setEditingCompanyLogo(null);
                                                        }
                                                        setShowGalleryModal(false);
                                                    }} className="w-full liquid-glass-inner rounded-xl border border-white/10 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all p-1 flex flex-col items-center gap-0.5 cursor-pointer">
                                                        <div className="w-full h-16 flex items-center justify-center overflow-hidden rounded-lg bg-black/40"><img src={url} alt={fileName} className="max-h-full max-w-full object-contain drop-shadow group-hover:scale-105 transition-transform" onError={(e) => { e.target.style.opacity = '0.25'; }} /></div>
                                                        <span className="text-[8px] text-gray-400 truncate w-full text-center font-mono">{fileName}</span>
                                                    </button>
                                                    <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-30">
                                                        {isCustom && (
                                                            <button 
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setRenameGalleryTarget(fileName);
                                                                    setRenameGalleryInput(fileName);
                                                                }}
                                                                className="w-5 h-5 bg-blue-600 hover:bg-blue-500 text-white rounded-full flex items-center justify-center text-[9px] shadow-lg"
                                                                title="Bild umbenennen"
                                                            >
                                                                ✏️
                                                            </button>
                                                        )}
                                                        {isCustom && (
                                                            <button 
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    const updatedGallery = customGalleryImages.filter(fn => fn !== fileName);
                                                                    setCustomGalleryImages(updatedGallery);
                                                                    if (dbRef && currentUser) dbRef.ref("fahrplanData/customGallery").set(updatedGallery);
                                                                }}
                                                                className="w-5 h-5 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] shadow-lg"
                                                                title="Aus Galerie löschen"
                                                            >
                                                                ✕
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {isManualFile && (
                                            <button type="button" onClick={() => {
                                                const manualName = gallerySearch.trim();
                                                if (!customGalleryImages.includes(manualName)) {
                                                    const updatedGallery = [...customGalleryImages, manualName];
                                                    setCustomGalleryImages(updatedGallery);
                                                    if (dbRef && currentUser) dbRef.ref("fahrplanData/customGallery").set(updatedGallery);
                                                }
                                                if (galleryTarget === 'sticker') {
                                                    pushToUndo(stickersByYear);
                                                    const centerPos = getViewportCenterPos();
                                                    const newStickerObj = { id: 'stk_' + Date.now(), src: `/Bilder/${manualName}`, x: centerPos.x, y: centerPos.y, monthIdx: centerPos.monthIdx, offsetY: centerPos.offsetY, width: 300 };
                                                    const yearListStk = [...currentYearStickers, newStickerObj];
                                                    let newStickersMap = { ...stickersByYear, [activeYear]: yearListStk };
                                                    newStickersMap = syncStickerToAllYears(newStickersMap, newStickerObj);
                                                    setStickersByYear(newStickersMap);
                                                    if (dbRef && currentUser) dbRef.ref("fahrplanData/stickersByYear").set(newStickersMap).catch(err => console.error(err));
                                                } else if (galleryTarget === 'monthImage') {
                                                    const inp = document.getElementById('tempMonthImgUrl');
                                                    if (inp) inp.value = `/Bilder/${manualName}`;
                                                } else if (galleryTarget === 'monthBgImage') {
                                                    const inp = document.getElementById('tempMonthBgUrl');
                                                    if (inp) inp.value = `/Bilder/${manualName}`;
                                                } else if (galleryTarget === 'yearImage') {
                                                    const inp = document.getElementById('tempYearImgInput');
                                                    if (inp) inp.value = `/Bilder/${manualName}`;
                                                } else if (galleryTarget === 'seasonalBg') {
                                                    const updatedBgs = { ...seasonalBgImages, [editingSeasonData.id]: `/Bilder/${manualName}` };
                                                    setSeasonalBgImages(updatedBgs);
                                                }
                                                setShowGalleryModal(false);
                                            }} className="col-span-full mt-4 group liquid-glass-inner rounded-xl border border-emerald-500/50 hover:border-emerald-400 hover:shadow-[0_0_15px_rgba(52,211,153,0.4)] transition-all p-3 flex items-center justify-center gap-2 cursor-pointer bg-emerald-950/30">
                                                <span className="text-xl">📄</span>
                                                <span className="text-sm font-bold text-white">"{gallerySearch.trim()}" manuell einfügen</span>
                                            </button>
                                        )}
                                    </div>
                                );
                            })()}
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-white/10">
                            <button onClick={() => { setShowBulkImportModal(true); setBulkImportText(''); }} className="px-4 py-2 text-xs font-bold rounded-full bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white border border-purple-400/50 shadow-lg transition-all cursor-pointer flex items-center gap-2">
                                <span>📦</span> Massen-Import
                            </button>
                            <button onClick={() => setShowGalleryModal(false)} className="btn-pop-ghost px-6 py-2 text-xs font-bold cursor-pointer">Schließen</button>
                        </div>
                    </div>
                </div>
            )}

            {activeModal === 'monthImage' && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
                    <div className="eurovision-popup w-full max-w-lg p-6 space-y-5">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <h3 className="text-xl font-bold text-white uppercase">Bilder für {MONTH_NAMES[selectedMonthIdxForImage]} ({activeYear})</h3>
                            <button onClick={()=>setActiveModal(null)} className="text-gray-400 hover:text-white w-7 h-7 flex items-center justify-center cursor-pointer"><i className="fas fa-times"></i></button>
                        </div>
                        <div className="bg-purple-950/40 p-3 rounded-2xl border border-purple-500/30 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-purple-200">Kopiere aus Jahr:</span>
                            <div className="flex items-center gap-2">
                                <select value={selectedCopyYear} onChange={(e) => setSelectedCopyYear(parseInt(e.target.value, 10))} className="p-1.5 text-xs bg-black/50 text-white border border-white/10 rounded-lg outline-none">
                                    {yearList.map(y => (<option key={y} value={y}>{y}</option>))}
                                </select>
                                <button type="button" onClick={() => { const sourceMonth = store[selectedCopyYear]?.[selectedMonthIdxForImage]; if (sourceMonth) { const headerInput = document.getElementById('tempMonthImgUrl'); const bgInput = document.getElementById('tempMonthBgUrl'); if (headerInput && sourceMonth.monthImage) headerInput.value = sourceMonth.monthImage; if (bgInput && sourceMonth.monthBgImage) bgInput.value = sourceMonth.monthBgImage; } }} className="btn-pop-purple px-3 py-1 text-xs font-bold cursor-pointer">Übernehmen</button>
                            </div>
                        </div>
                        <div className="space-y-2 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                            <h4 className="text-xs text-purple-300 font-extrabold uppercase">1. Monatsbild (Kopfzeile)</h4>
                            <div><label className="block text-[10px] text-gray-300 mb-1 font-bold uppercase">Bild-Link / GIF URL</label><div className="flex gap-2"><input type="text" id="tempMonthImgUrl" defaultValue={store[activeYear]?.[selectedMonthIdxForImage]?.monthImage || ''} className="flex-1 p-2 text-white font-mono text-xs bg-black/40" placeholder="/Bilder/... oder https://..." /><button type="button" onClick={() => { setGalleryTarget('monthImage'); setGallerySearch(''); setShowGalleryModal(true); }} className="px-3 py-2 bg-gradient-to-r from-[#0e7490] to-[#155e75] text-white rounded-lg text-[10px] font-bold whitespace-nowrap">🖼️ Galerie</button></div></div>
                        </div>
                        <div className="space-y-2 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                            <h4 className="text-xs text-purple-300 font-extrabold uppercase">2. Monats-Hintergrundbild</h4>
                            <div><label className="block text-[10px] text-gray-300 mb-1 font-bold uppercase">Bild-Link / GIF URL</label><div className="flex gap-2"><input type="text" id="tempMonthBgUrl" defaultValue={store[activeYear]?.[selectedMonthIdxForImage]?.monthBgImage || ''} className="flex-1 p-2 text-white font-mono text-xs bg-black/40" placeholder="/Bilder/... oder https://..." /><button type="button" onClick={() => { setGalleryTarget('monthBgImage'); setGallerySearch(''); setShowGalleryModal(true); }} className="px-3 py-2 bg-gradient-to-r from-[#0e7490] to-[#155e75] text-white rounded-lg text-[10px] font-bold whitespace-nowrap">🖼️ Galerie</button></div></div>
                        </div>
                        <div className="flex items-center gap-2 pt-1"><input type="checkbox" id="applyAllYearsCheck" checked={applyToAllYears} onChange={(e) => setApplyToAllYears(e.target.checked)} className="w-4 h-4 rounded text-purple-600 cursor-pointer" /><label htmlFor="applyAllYearsCheck" className="text-xs text-gray-300 cursor-pointer">Für alle Jahre übernehmen (ansonsten nur für {activeYear})</label></div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                            <button onClick={()=>setActiveModal(null)} className="btn-pop-ghost text-xs px-4 py-2 font-bold cursor-pointer">Abbrechen</button>
                            <button onClick={async ()=>{
                                if (selectedMonthIdxForImage === null) return;
                                const newStore = JSON.parse(JSON.stringify(store));
                                const finalHeaderImg = document.getElementById('tempMonthImgUrl')?.value || '';
                                const finalBgImg = document.getElementById('tempMonthBgUrl')?.value || '';
                                const targetMIdx = Number(selectedMonthIdxForImage);
                                if (applyToAllYears) {
                                    yearList.forEach(yKey => {
                                        if (!newStore[yKey]) return;
                                        if (!newStore[yKey][targetMIdx]) return;
                                        newStore[yKey][targetMIdx].monthImage = finalHeaderImg;
                                        newStore[yKey][targetMIdx].monthBgImage = finalBgImg;
                                        if (dbRef && currentUser) {
                                            dbRef.ref(`fahrplanData/store/${yKey}/${targetMIdx}/monthImage`).set(finalHeaderImg);
                                            dbRef.ref(`fahrplanData/store/${yKey}/${targetMIdx}/monthBgImage`).set(finalBgImg);
                                        }
                                    });
                                } else {
                                    if (newStore[activeYear]?.[targetMIdx]) {
                                        newStore[activeYear][targetMIdx].monthImage = finalHeaderImg;
                                        newStore[activeYear][targetMIdx].monthBgImage = finalBgImg;
                                        saveSingleMonthField(activeYear, targetMIdx, 'monthImage', finalHeaderImg);
                                        saveSingleMonthField(activeYear, targetMIdx, 'monthBgImage', finalBgImg);
                                    }
                                }
                                setStore(newStore);
                                setActiveModal(null);
                            }} className="btn-pop-purple font-bold text-xs px-6 py-2 cursor-pointer">Speichern</button>
                        </div>
                    </div>
                </div>
            )}

            {showBulkImportModal && (() => {
                const lines = bulkImportText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
                const combinedList = Array.from(new Set([...GALLERY_IMAGES, ...customGalleryImages]));
                const seenInInput = new Set();
                const parsed = lines.map(name => {
                    const isDuplicate = combinedList.includes(name);
                    const isDuplicateInInput = seenInInput.has(name);
                    if (!isDuplicate && !isDuplicateInInput) seenInInput.add(name);
                    return { name, isDuplicate, isDuplicateInInput };
                });
                const newOnes = parsed.filter(p => !p.isDuplicate && !p.isDuplicateInInput);
                return (
                    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-[999999999]">
                        <div className="liquid-glass-card eurovision-popup w-full max-w-2xl p-6 space-y-4 border border-purple-500/50 shadow-2xl max-h-[90vh] flex flex-col">
                            <div className="flex justify-between items-center border-b border-white/10 pb-3">
                                <div className="flex items-center gap-2"><span className="text-3xl">📦</span><div><h3 className="text-xl font-black text-white uppercase font-['Outfit']">Massen-Import</h3><p className="text-xs text-purple-300">Füge alle Dateinamen untereinander ein – eine pro Zeile</p></div></div>
                                <button onClick={() => setShowBulkImportModal(false)} className="text-gray-400 hover:text-white w-8 h-8 flex items-center justify-center cursor-pointer"><i className="fas fa-times"></i></button>
                            </div>
                            <textarea
                                value={bulkImportText}
                                onChange={(e) => setBulkImportText(e.target.value)}
                                rows="8"
                                placeholder={"logo_neu1.png\nlogo_neu2.gif\ndeco_winter_snow.png\n..."}
                                className="w-full p-3 text-xs font-mono text-white bg-black/40 border border-white/10 rounded-xl outline-none focus:border-purple-400 resize-none"
                                autoFocus
                            />
                            {parsed.length > 0 && (
                                <div className="flex-grow overflow-y-auto no-scrollbar max-h-40 space-y-1 pr-1">
                                    <div className="text-xs text-gray-400 mb-1">
                                        <span className="font-bold text-emerald-300">{newOnes.length} neu</span>
                                        {parsed.filter(p => p.isDuplicate).length > 0 && <span> · <span className="font-bold text-amber-300">{parsed.filter(p => p.isDuplicate).length} schon in Galerie</span></span>}
                                        {parsed.filter(p => p.isDuplicateInInput).length > 0 && <span> · <span className="font-bold text-rose-300">{parsed.filter(p => p.isDuplicateInInput).length} doppelt in Eingabe</span></span>}
                                    </div>
                                    {parsed.map((p, i) => (
                                        <div key={i} className={`text-xs font-mono px-2 py-1 rounded ${p.isDuplicate || p.isDuplicateInInput ? 'bg-rose-950/40 text-rose-300 line-through' : 'bg-emerald-950/40 text-emerald-200'}`}>
                                            {p.isDuplicate ? '❌' : (p.isDuplicateInInput ? '⚠️' : '✅')} {p.name}
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                                <button onClick={() => setShowBulkImportModal(false)} className="btn-pop-ghost px-4 py-2 text-xs font-bold cursor-pointer">Abbrechen</button>
                                <button
                                    onClick={() => {
                                        if (newOnes.length === 0) return;
                                        const updatedGallery = [...customGalleryImages, ...newOnes.map(p => p.name)];
                                        setCustomGalleryImages(updatedGallery);
                                        if (dbRef && currentUser) dbRef.ref("fahrplanData/customGallery").set(updatedGallery);
                                        setShowBulkImportModal(false);
                                        setBulkImportText('');
                                    }}
                                    disabled={newOnes.length === 0}
                                    className={`px-5 py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${newOnes.length > 0 ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.4)]' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}
                                >
                                    {newOnes.length > 0 ? `${newOnes.length} Bilder hinzufügen` : 'Keine neuen Bilder'}
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* UMBENENNEN-MODAL */}
            {renameGalleryTarget && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[999999999]">
                    <div className="eurovision-popup w-full max-w-sm p-6 space-y-4 border border-blue-500/40 shadow-[0_20px_60px_rgba(59,130,246,0.3)]">
                        <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                            <span className="text-3xl">✏️</span>
                            <h3 className="text-lg font-black text-white uppercase">Bild umbenennen</h3>
                        </div>
                        <p className="text-xs text-gray-400">Alter Name: <span className="font-mono text-gray-200">{renameGalleryTarget}</span></p>
                        <input
                            type="text"
                            autoFocus
                            value={renameGalleryInput}
                            onChange={(e) => setRenameGalleryInput(e.target.value)}
                            className="w-full p-2.5 text-sm text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-blue-400 font-mono"
                            placeholder="Neuer Dateiname..."
                        />
                        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                            <button onClick={() => { setRenameGalleryTarget(null); setRenameGalleryInput(''); }} className="btn-pop-ghost px-4 py-2 text-xs font-bold cursor-pointer">Abbrechen</button>
                            <button onClick={() => {
                                const trimmed = renameGalleryInput.trim();
                                if (!trimmed || trimmed === renameGalleryTarget) { setRenameGalleryTarget(null); setRenameGalleryInput(''); return; }
                                // Prüfen ob Name schon existiert
                                const combinedList = Array.from(new Set([...GALLERY_IMAGES, ...customGalleryImages]));
                                if (combinedList.includes(trimmed) && trimmed !== renameGalleryTarget) {
                                    alert(`Der Name "${trimmed}" existiert bereits!`);
                                    return;
                                }
                                // In customGalleryImages umbenennen
                                const updatedGallery = customGalleryImages.map(fn => fn === renameGalleryTarget ? trimmed : fn);
                                setCustomGalleryImages(updatedGallery);
                                if (dbRef && currentUser) dbRef.ref("fahrplanData/customGallery").set(updatedGallery);
                                setRenameGalleryTarget(null);
                                setRenameGalleryInput('');
                            }} className="px-5 py-2 text-xs font-bold rounded-full bg-blue-600 hover:bg-blue-500 text-white transition-all cursor-pointer">Umbenennen</button>
                        </div>
                    </div>
                </div>
            )}

            {/* LÖSCH-BESTÄTIGUNGS-MODAL */}
            {confirmDialog.isOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[99999999]">
                    <div className="eurovision-popup w-full max-w-sm p-6 space-y-4 border border-red-500/40 shadow-[0_20px_60px_rgba(220,38,38,0.3)]">
                        <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                            <span className="text-3xl">⚠️</span>
                            <h3 className="text-lg font-black text-white uppercase">{confirmDialog.title}</h3>
                        </div>
                        <p className="text-sm text-gray-300 leading-relaxed">{confirmDialog.message}</p>
                        <div className="flex justify-end gap-2 pt-2">
                            <button onClick={() => setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null })} className="btn-pop-ghost px-4 py-2 text-xs font-bold cursor-pointer">Abbrechen</button>
                            <button onClick={() => { if (confirmDialog.onConfirm) confirmDialog.onConfirm(); setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null }); }} className="px-5 py-2 text-xs font-bold rounded-full bg-red-600 hover:bg-red-500 text-white transition-all cursor-pointer shadow-[0_4px_12px_rgba(220,38,38,0.4)]">Löschen</button>
                        </div>
                    </div>
                </div>
            )}

            {/* =========================================================
                SCHWEBENDES LIQUID GLASS RADIO DOCK (Kompakt & Griffig)
                ========================================================= */}
            <div className={`fixed bottom-3 left-0 right-0 z-[999999] flex justify-center px-4 pointer-events-none transition-all duration-300 ease-out ${showRadio && !activeModal && !previewDayData && !showCompanyManager && !editingCompanyLogo && !showCompanyGallery && !editingSeasonData && !showJanuarOvertimeModal && !showVacationModal && !convoyDetailsData && !showGalleryModal && !showBulkImportModal && !renameGalleryTarget && !confirmDialog.isOpen ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 invisible'}`}>
                <div
                    className="pointer-events-auto relative rounded-[28px] p-4 flex items-center gap-4 overflow-hidden"
                    style={{
                        width: 'min(480px, 100%)',
                        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, rgba(126, 34, 206, 0.18) 50%, rgba(14, 16, 26, 0.72) 100%)',
                        backdropFilter: 'blur(26px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(26px) saturate(180%)',
                        border: '1px solid rgba(255, 255, 255, 0.26)',
                        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(255, 255, 255, 0.08)'
                    }}
                >
                    {/* Liquid Glass Lichtreflex oben */}
                    <div className="absolute inset-x-8 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"></div>

                    {/* Ambient Glow beim Abspielen */}
                    {isRadioPlaying && (
                        <div className="absolute -left-6 -bottom-6 w-36 h-36 bg-gradient-to-tr from-purple-500/40 to-pink-500/30 rounded-full blur-2xl pointer-events-none animate-pulse"></div>
                    )}

                    {/* Play / Pause Button (größer & höher) */}
                    <button
                        onClick={() => {
                            const el = radioRef.current;
                            if (!el) return;
                            el.volume = effectiveVolume;
                            if (isRadioPlaying) {
                                el.pause();
                            } else {
                                try { el.load(); } catch (e) {}
                                el.volume = effectiveVolume;
                                el.play().catch(e => console.error("Play error:", e));
                            }
                        }}
                        className={`relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 ${isRadioPlaying ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white border border-white/40 shadow-[0_0_25px_rgba(168,85,247,0.6),inset_0_1px_1px_rgba(255,255,255,0.6)] scale-[1.03]' : 'bg-white/10 hover:bg-white/18 border border-white/20 text-white hover:scale-105'}`}
                        title={isRadioPlaying ? 'Pause' : 'Abspielen'}
                    >
                        <i className={`fas ${isRadioPlaying ? 'fa-pause' : 'fa-play'} text-lg ${isRadioPlaying ? '' : 'ml-0.5'}`}></i>
                    </button>

                    {/* Mitte: Sender-Auswahl & Lautstärke */}
                    <div className="relative z-10 flex-1 min-w-0 flex flex-col gap-2.5">
                        <button
                            onClick={() => { setShowStationPicker(true); setShowAddStation(false); setStationSearch(''); setEditingStationId(null); }}
                            className="group w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 hover:border-purple-300/50 transition-all cursor-pointer min-w-0 text-left"
                            title="Sender wechseln & verwalten"
                        >
                            {isRadioPlaying ? (
                                <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping shrink-0"></span>
                            ) : (
                                <i className="fas fa-radio text-xs text-purple-300 shrink-0"></i>
                            )}
                            <span className="text-white font-black font-['Outfit'] text-sm sm:text-base truncate">
                                {radioStations.find(s => s.id === currentStationId)?.name || 'Sender wählen'}
                            </span>
                        </button>

                        {/* Volume Slider */}
                        <div className="flex items-center gap-2 px-1">
                            <button
                                onClick={() => setRadioVolume(v => v === 0 ? 0.7 : 0)}
                                className="text-white/75 hover:text-white transition-colors cursor-pointer w-4 flex justify-center shrink-0"
                                title={radioVolume === 0 ? "Ton an" : "Stummschalten"}
                            >
                                <i className={`fas ${radioVolume === 0 ? 'fa-volume-xmark text-rose-300' : radioVolume < 0.4 ? 'fa-volume-low' : 'fa-volume-high'} text-xs`}></i>
                            </button>
                            <div className="relative flex-grow h-5 flex items-center">
                                <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-purple-400 via-pink-400 to-white transition-all duration-75 shadow-[0_0_8px_rgba(232,121,249,0.7)]"
                                        style={{ width: `${radioVolume * 100}%` }}
                                    ></div>
                                </div>
                                <input
                                    type="range" min="0" max="1" step="0.01"
                                    value={radioVolume}
                                    onChange={(e) => setRadioVolume(parseFloat(e.target.value))}
                                    className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
                                    aria-label="Lautstärke"
                                />
                            </div>
                            <span className="text-[11px] text-white/70 font-mono w-7 text-right select-none shrink-0">
                                {Math.round(radioVolume * 100)}%
                            </span>
                        </div>
                    </div>

                    {/* Rechts: Schließen-Button */}
                    <button
                        onClick={() => { setShowRadio(false); setShowStationPicker(false); if (radioRef.current) radioRef.current.pause(); }}
                        className="relative z-10 w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 hover:border-rose-400/50 text-white/80 hover:text-rose-200 flex items-center justify-center transition-all cursor-pointer shrink-0"
                        title="Radio schließen"
                    >
                        <i className="fas fa-times text-xs"></i>
                    </button>

                    <audio
                        ref={radioRef}
                        src={radioStations.find(s => s.id === currentStationId)?.url || ''}
                        onPlay={() => setIsRadioPlaying(true)}
                        onPause={() => setIsRadioPlaying(false)}
                        onError={() => setIsRadioPlaying(false)}
                        preload="none"
                        crossOrigin="anonymous"
                    />
                </div>
            </div>

            {/* =========================================================
                LIQUID GLASS SENDER-POPUP (Modal)
                ========================================================= */}
            {showStationPicker && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-[99999999] animate-fade-in-soft"
                    onClick={() => { setShowStationPicker(false); setShowAddStation(false); setEditingStationId(null); }}
                >
                    <div
                        className="w-full max-w-md rounded-3xl p-5 sm:p-6 space-y-4 relative overflow-hidden"
                        style={{
                            background: 'linear-gradient(145deg, rgba(30, 27, 48, 0.72) 0%, rgba(14, 16, 26, 0.85) 100%)',
                            backdropFilter: 'blur(28px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(28px) saturate(180%)',
                            border: '1px solid rgba(255, 255, 255, 0.22)',
                            boxShadow: '0 25px 70px rgba(0, 0, 0, 0.85), inset 0 1px 1px rgba(255, 255, 255, 0.3)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Glas-Lichtkante oben */}
                        <div className="absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-purple-300/70 to-transparent pointer-events-none"></div>

                        {/* Popup Header */}
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-white/20 flex items-center justify-center text-purple-200 shadow-inner">
                                    <i className="fas fa-radio text-sm"></i>
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white uppercase tracking-wider font-['Outfit']">Radiosender</h3>
                                    <p className="text-[11px] text-purple-200/70">{radioStations.length} Sender verfügbar</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => { setShowAddStation(v => !v); setEditingStationId(null); }}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${showAddStation ? 'bg-purple-600 border-purple-400 text-white' : 'liquid-glass-btn text-purple-200 hover:text-white'}`}
                                >
                                    <i className="fas fa-plus text-[10px]"></i> Neu
                                </button>
                                <button
                                    onClick={() => { setShowStationPicker(false); setShowAddStation(false); setEditingStationId(null); }}
                                    className="liquid-glass-btn w-8 h-8 rounded-xl text-gray-300 hover:text-white flex items-center justify-center cursor-pointer"
                                >
                                    <i className="fas fa-times text-xs"></i>
                                </button>
                            </div>
                        </div>

                        {/* Neuen Sender hinzufügen */}
                        {showAddStation && (
                            <div className="rounded-2xl bg-white/[0.05] border border-purple-400/30 p-3.5 space-y-2.5 animate-fade-in-soft">
                                <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 block">Neuen Sender anlegen</span>
                                <input
                                    type="text"
                                    placeholder="Sendername (z. B. 1LIVE, Technobase.FM)"
                                    value={newStationName}
                                    onChange={(e) => setNewStationName(e.target.value)}
                                    className="w-full px-3 py-2 text-xs text-white bg-black/40 border border-white/15 rounded-xl outline-none focus:border-purple-400 transition-colors"
                                />
                                <input
                                    type="text"
                                    placeholder="Stream-URL (https://...)"
                                    value={newStationUrl}
                                    onChange={(e) => setNewStationUrl(e.target.value)}
                                    className="w-full px-3 py-2 text-xs text-white font-mono bg-black/40 border border-white/15 rounded-xl outline-none focus:border-purple-400 transition-colors"
                                />
                                <div className="flex justify-end gap-2 pt-1">
                                    <button
                                        onClick={() => { setShowAddStation(false); setNewStationName(''); setNewStationUrl(''); }}
                                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white cursor-pointer"
                                    >
                                        Abbrechen
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (!newStationName.trim() || !newStationUrl.trim()) return;
                                            const newStation = { id: 'st_' + Date.now(), name: newStationName.trim(), url: newStationUrl.trim() };
                                            const updated = [...radioStations, newStation];
                                            setRadioStations(updated);
                                            if (dbRef && currentUser) dbRef.ref("fahrplanData/radioStations").set(updated).catch(err => console.error(err));
                                            setCurrentStationId(newStation.id);
                                            localStorage.setItem("grumpany_radio_current", newStation.id);
                                            setIsRadioPlaying(false);
                                            if (radioRef.current) radioRef.current.pause();
                                            setNewStationName(''); setNewStationUrl(''); setShowAddStation(false);
                                        }}
                                        className="btn-pop-purple px-4 py-1.5 text-xs font-bold cursor-pointer"
                                    >
                                        Speichern
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Suchleiste */}
                        <div className="relative">
                            <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-purple-300/60"></i>
                            <input
                                type="text"
                                placeholder="Sender suchen..."
                                value={stationSearch}
                                onChange={(e) => setStationSearch(e.target.value)}
                                autoFocus={!showAddStation}
                                className="w-full pl-9 pr-3 py-2.5 text-xs text-white bg-white/[0.06] border border-white/15 rounded-2xl outline-none focus:border-purple-400 transition-colors"
                            />
                        </div>

                        {/* Senderliste */}
                        <div className="max-h-64 overflow-y-auto no-scrollbar space-y-1.5 pr-0.5">
                            {radioStations.filter(s => s.name.toLowerCase().includes(stationSearch.toLowerCase())).map(st => {
                                const isEditing = editingStationId === st.id;
                                const isSelected = st.id === currentStationId;
                                return (
                                    <div
                                        key={st.id}
                                        className={`rounded-2xl border transition-all ${isSelected ? 'bg-gradient-to-r from-purple-600/30 to-pink-600/20 border-purple-400/60 shadow-[0_0_20px_rgba(168,85,247,0.2)]' : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10'}`}
                                    >
                                        {isEditing ? (
                                            <div className="p-3 space-y-2">
                                                <input
                                                    type="text"
                                                    value={editStationName}
                                                    onChange={(e) => setEditStationName(e.target.value)}
                                                    placeholder="Sendername"
                                                    className="w-full px-3 py-1.5 text-xs text-white bg-black/50 border border-white/15 rounded-xl outline-none focus:border-purple-400"
                                                />
                                                <input
                                                    type="text"
                                                    value={editStationUrl}
                                                    onChange={(e) => setEditStationUrl(e.target.value)}
                                                    placeholder="Stream-URL"
                                                    className="w-full px-3 py-1.5 text-xs text-white font-mono bg-black/50 border border-white/15 rounded-xl outline-none focus:border-purple-400"
                                                />
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => { setEditingStationId(null); setEditStationName(''); setEditStationUrl(''); }}
                                                        className="px-3 py-1 rounded-xl text-[11px] font-bold text-gray-400 hover:text-white cursor-pointer"
                                                    >
                                                        Abbrechen
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            const trimmedName = editStationName.trim();
                                                            const trimmedUrl = editStationUrl.trim();
                                                            if (!trimmedName || !trimmedUrl) return;
                                                            const updated = radioStations.map(s => s.id === st.id ? { ...s, name: trimmedName, url: trimmedUrl } : s);
                                                            setRadioStations(updated);
                                                            if (dbRef && currentUser) dbRef.ref("fahrplanData/radioStations").set(updated).catch(err => console.error(err));
                                                            if (currentStationId === st.id && radioRef.current) {
                                                                radioRef.current.pause();
                                                                radioRef.current.load();
                                                                setIsRadioPlaying(false);
                                                            }
                                                            setEditingStationId(null);
                                                            setEditStationName('');
                                                            setEditStationUrl('');
                                                        }}
                                                        className="btn-pop-purple px-3.5 py-1 text-[11px] font-bold cursor-pointer"
                                                    >
                                                        Speichern
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1.5 pr-2">
                                                <button
                                                    onClick={() => {
                                                        setCurrentStationId(st.id);
                                                        localStorage.setItem("grumpany_radio_current", st.id);
                                                        setShowStationPicker(false);
                                                        setStationSearch('');
                                                        if (radioRef.current) {
                                                            radioRef.current.pause();
                                                            setTimeout(() => {
                                                                if (radioRef.current) {
                                                                    radioRef.current.load();
                                                                    radioRef.current.volume = effectiveVolume;
                                                                    radioRef.current.play().catch(() => setIsRadioPlaying(false));
                                                                }
                                                            }, 50);
                                                        }
                                                    }}
                                                    className="flex-1 flex items-center gap-3 text-left px-3.5 py-2.5 cursor-pointer min-w-0"
                                                >
                                                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border ${isSelected ? 'bg-purple-500 text-white border-white/40 shadow' : 'bg-white/5 text-gray-400 border-white/10'}`}>
                                                        <i className={`fas ${isSelected && isRadioPlaying ? 'fa-volume-high' : 'fa-music'} text-[10px]`}></i>
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className={`text-xs sm:text-sm font-bold truncate ${isSelected ? 'text-white' : 'text-gray-200'}`}>{st.name}</div>
                                                        <div className="text-[10px] text-gray-400 font-mono truncate">{st.url}</div>
                                                    </div>
                                                </button>
                                                <button
                                                    onClick={() => { setEditingStationId(st.id); setEditStationName(st.name); setEditStationUrl(st.url); }}
                                                    className="w-7 h-7 rounded-xl text-gray-400 hover:text-purple-200 hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                                    title="Sender bearbeiten"
                                                >
                                                    <i className="fas fa-pen text-[10px]"></i>
                                                </button>
                                                {st.id !== 'bollerwagen' && (
                                                    <button
                                                        onClick={() => {
                                                            const updated = radioStations.filter(s => s.id !== st.id);
                                                            setRadioStations(updated);
                                                            if (dbRef && currentUser) dbRef.ref("fahrplanData/radioStations").set(updated).catch(err => console.error(err));
                                                            if (currentStationId === st.id) {
                                                                setCurrentStationId(updated[0].id);
                                                                localStorage.setItem("grumpany_radio_current", updated[0].id);
                                                                setIsRadioPlaying(false);
                                                                if (radioRef.current) radioRef.current.pause();
                                                            }
                                                        }}
                                                        className="w-7 h-7 rounded-xl text-gray-400 hover:text-rose-300 hover:bg-rose-500/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                                        title="Sender löschen"
                                                    >
                                                        <i className="fas fa-trash text-[10px]"></i>
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            {radioStations.filter(s => s.name.toLowerCase().includes(stationSearch.toLowerCase())).length === 0 && (
                                <div className="text-xs text-gray-400 text-center py-6">Kein Sender gefunden</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function shadeColor(hex, percent) {
    let R = parseInt(hex.substring(1, 3), 16);
    let G = parseInt(hex.substring(3, 5), 16);
    let B = parseInt(hex.substring(5, 7), 16);
    R = Math.round(R * (100 + percent) / 100);
    G = Math.round(G * (100 + percent) / 100);
    B = Math.round(B * (100 + percent) / 100);
    R = Math.max(0, Math.min(255, R));
    G = Math.max(0, Math.min(255, G));
    B = Math.max(0, Math.min(255, B));
    return '#' + ((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1);
}