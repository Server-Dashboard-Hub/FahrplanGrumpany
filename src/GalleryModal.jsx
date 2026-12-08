import React, { useState, useEffect, useRef } from 'react';
import { resolveMediaUrl } from './utils';

export default function GalleryModal({
    target, search, setSearch, images, customImages,
    onPick, onAddManual, onRename, onDeleteCustom, onBulkImport, onClose
}) {
    const searchRef = useRef(null);

    useEffect(() => { searchRef.current?.focus(); }, []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== 'Escape') return;
            onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const searchLower = search.toLowerCase();
    const filtered = images.filter(fn => fn.toLowerCase().includes(searchLower));
    const isManualFile = search.trim().length > 2 && !filtered.some(fn => fn.toLowerCase() === searchLower);

    const handleItemClick = (fileName) => {
        onPick(fileName);
    };

    return (
        <div
            className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[9999999]"
            onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="liquid-glass-card eurovision-popup w-full max-w-5xl p-5 space-y-3 border border-cyan-500/50 shadow-2xl h-[88vh] flex flex-col">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl">🖼️</span>
                        <div>
                            <h3 className="text-xl font-black text-white uppercase font-['Outfit']">Bilder-Galerie</h3>
                            <p className="text-xs text-cyan-300">
                                Klick auf ein Bild → wird verwendet
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-[11px] text-gray-400 font-mono">{filtered.length} Bilder</span>
                        <button onClick={onClose} className="text-gray-400 hover:text-white w-8 h-8 flex items-center justify-center cursor-pointer" title="Schließen (Esc)"><i className="fas fa-times"></i></button>
                    </div>
                </div>

                <div className="relative">
                    <input
                        ref={searchRef}
                        type="text"
                        placeholder="Bild suchen..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full p-2.5 pr-9 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-cyan-400 text-sm"
                    />
                    {search && (
                        <button onClick={() => { setSearch(''); searchRef.current?.focus(); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400 hover:text-white flex items-center justify-center cursor-pointer" title="Suche leeren"><i className="fas fa-times text-xs"></i></button>
                    )}
                </div>

                <div className="flex-grow overflow-y-auto no-scrollbar pr-1">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                        {filtered.map((fileName) => {
                            const url = resolveMediaUrl(`/Bilder/${fileName}`);
                            const isCustom = customImages.includes(fileName);
                                            return (
                                <div key={fileName} className="relative group">
                                    <button
                                        type="button"
                                        onClick={() => handleItemClick(fileName)}
                                        className={`w-full liquid-glass-inner rounded-xl border transition-all p-1.5 flex flex-col items-center gap-1 cursor-pointer border-white/10 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)]`}
                                    >
                                        <div className="w-full h-28 flex items-center justify-center overflow-hidden rounded-lg bg-black/40">
                                            <img src={url} alt={fileName} loading="lazy" className="max-h-full max-w-full object-contain drop-shadow group-hover:scale-105 transition-transform" onError={(e) => { e.target.style.opacity = '0.25'; }} />
                                        </div>
                                        <span className="text-[10px] text-gray-300 truncate w-full text-center font-mono" title={fileName}>{fileName}</span>
                                    </button>
                                    {isCustom && (
                                        <div className="absolute top-1.5 right-1.5 flex gap-1 z-30">
                                            <button type="button" onClick={(e) => { e.stopPropagation(); onRename(fileName); }} className="w-6 h-6 bg-blue-600/90 hover:bg-blue-500 text-white rounded-full flex items-center justify-center text-[10px] shadow-lg cursor-pointer" title="Bild umbenennen">✏️</button>
                                            <button type="button" onClick={(e) => { e.stopPropagation(); onDeleteCustom(fileName); }} className="w-6 h-6 bg-red-600/90 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] shadow-lg cursor-pointer" title="Aus Galerie löschen">✕</button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {filtered.length === 0 && !isManualFile && (
                            <div className="col-span-full text-center text-sm text-gray-400 py-10">Keine Bilder gefunden.</div>
                        )}
                        {isManualFile && (
                            <button type="button" onClick={() => onAddManual(search.trim())} className="col-span-full mt-2 liquid-glass-inner rounded-xl border border-emerald-500/50 hover:border-emerald-400 transition-colors p-3 flex items-center justify-center gap-2 cursor-pointer bg-emerald-950/30">
                                <span className="text-xl">📄</span>
                                <span className="text-sm font-bold text-white">"{search.trim()}" manuell einfügen</span>
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-2 pt-3 border-t border-white/10">
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={onBulkImport} className="px-4 py-2 text-xs font-bold rounded-full bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white border border-purple-400/50 shadow-lg transition-all cursor-pointer flex items-center gap-2">
                            <span>📦</span> Massen-Import
                        </button>
                    </div>
                    <button onClick={onClose} className="btn-pop-ghost px-6 py-2 text-xs font-bold cursor-pointer">Schließen</button>
                </div>
            </div>
        </div>
    );
}
