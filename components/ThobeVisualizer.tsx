
import React from 'react';
import { Measurements, MeasurementConfig } from '../types';
import { useLanguage } from '../utils/LanguageContext';

interface ThobeVisualizerProps {
    activePart?: string | null;
    measurements?: Measurements; // If provided, values will be shown (Print Mode)
    isPrintMode?: boolean;
    showDualUnits?: boolean;
    measurementConfig?: MeasurementConfig; // Added to hide disabled measurements
}

export const ThobeVisualizer: React.FC<ThobeVisualizerProps> = ({ activePart, measurements, isPrintMode = false, showDualUnits = false, measurementConfig }) => {
    const { t } = useLanguage();
    const isActive = (part: string) => activePart === part;
    
    // Check if measurement is enabled (default to true if config is missing)
    const isEnabled = (key: string) => !measurementConfig || measurementConfig[key] !== false;

    // Style Helpers
    const strokeColor = (part: string) => isActive(part) ? "#B4941F" : "#94a3b8"; // Gold active
    const strokeWidth = (part: string) => isActive(part) || isPrintMode ? 6 : 3;
    const opacity = (part: string) => isActive(part) || isPrintMode ? 1 : 0.6;
    const textFill = (part: string) => isActive(part) ? "#B4941F" : "#475569"; // Darker slate
    const textWeight = (part: string) => isActive(part) || isPrintMode ? "900" : "800";
    const fontSize = (part: string) => isActive(part) || isPrintMode ? "32" : "28"; 

    // Helper to get text display
    const getLabel = (key: keyof Measurements, labelTrans: string) => {
        if (measurements && measurements[key]) {
            const val = measurements[key];
            if (showDualUnits) {
                const cmVal = (val * 2.54).toFixed(1);
                return `${labelTrans}: ${val}" (${cmVal}cm)`;
            }
            return `${labelTrans}: ${val}`;
        }
        return labelTrans;
    };

    // Text with Halo Effect Props
    const textProps = (part: string) => ({
        fill: textFill(part),
        opacity: opacity(part),
        fontSize: fontSize(part),
        fontWeight: textWeight(part),
        stroke: "white",
        strokeWidth: "12",
        paintOrder: "stroke",
        strokeLinecap: "round" as "round",
        strokeLinejoin: "round" as "round",
        style: { paintOrder: 'stroke' }
    });

    return (
        <div className={`relative w-full flex items-center justify-center bg-sand-50 rounded-[3rem] border border-sand-200 overflow-hidden shadow-inner ${isPrintMode ? 'h-[600px] p-0 bg-white border-0 shadow-none' : 'h-[550px] xl:h-[650px] p-4'}`}>
            <svg 
                version="1.0" 
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 704 1400"
                preserveAspectRatio="xMidYMid meet"
                className="h-full w-full drop-shadow-xl"
            >
                <defs>
                     <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.15"/>
                     </filter>
                     <linearGradient id="thobeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="50%" stopColor="#f8fafc" />
                        <stop offset="100%" stopColor="#e2e8f0" />
                    </linearGradient>
                </defs>

                {/* --- THOBE BASE LAYER (Outline) --- */}
                <g transform="translate(0.000000,1472.000000) scale(0.100000,-0.100000)" fill="url(#thobeGradient)" stroke="#94a3b8" strokeWidth="25" filter="url(#shadow)">
                   <path d="M3290 14309 c-323 -30 -560 -106 -613 -196 -12 -22 -23 -74 -32 -164 -8 -72 -15 -132 -17 -134 -4 -3 -610 -244 -778 -309 -80 -31 -192 -75 -250 -97 -126 -49 -183 -84 -244 -148 -132 -142 -188 -288 -281 -736 -145 -697 -283 -1335 -326 -1510 -42 -169 -51 -224 -59 -355 -6 -85 -15 -211 -20 -280 -19 -240 -30 -568 -31 -935 0 -203 -4 -460 -8 -570 -4 -110 -5 -205 -4 -211 6 -17 73 -51 138 -68 170 -46 471 -20 504 43 5 9 16 126 26 261 16 221 21 256 51 359 19 63 46 174 60 245 68 352 109 547 149 716 61 257 105 487 115 605 5 55 20 152 34 215 45 196 78 331 81 328 2 -2 9 -113 15 -248 12 -247 5 -589 -20 -915 -14 -179 -47 -679 -65 -980 -8 -137 -17 -268 -20 -290 -6 -50 -29 -345 -55 -705 -11 -151 -36 -491 -55 -755 -19 -264 -39 -541 -45 -615 -11 -158 -69 -1028 -125 -1880 -49 -741 -97 -1507 -120 -1880 -8 -140 -19 -325 -25 -410 -25 -386 -40 -627 -46 -778 l-7 -163 34 -36 c72 -75 328 -171 569 -212 137 -24 316 -35 810 -51 179 -6 390 -17 470 -25 185 -19 437 -19 615 0 77 8 327 19 555 25 437 11 622 21 782 45 249 37 509 131 608 221 l40 36 0 111 c0 61 -7 250 -15 421 -32 661 -63 1323 -70 1491 -3 66 -10 201 -15 300 -6 99 -15 290 -20 425 -6 135 -15 331 -20 435 -6 105 -17 318 -25 475 -8 157 -22 413 -30 570 -18 342 -41 774 -55 1000 -5 91 -14 257 -20 370 -12 241 -34 622 -55 945 -8 127 -19 334 -25 460 -26 565 -51 1050 -60 1160 -50 615 -56 883 -31 1267 8 120 16 216 18 214 2 -1 19 -61 39 -132 20 -71 53 -186 75 -256 33 -111 38 -139 37 -220 -1 -102 22 -250 102 -668 27 -140 65 -349 84 -465 36 -219 51 -290 91 -415 21 -66 25 -106 34 -333 6 -156 14 -264 21 -272 19 -23 105 -54 181 -66 136 -21 374 11 438 59 l26 19 -3 824 c-2 453 -8 869 -13 924 -5 55 -16 174 -24 265 -15 173 -18 190 -115 660 -34 162 -70 338 -80 390 -11 52 -51 250 -90 440 -39 190 -82 403 -96 474 -28 150 -36 183 -71 291 -61 189 -142 323 -236 394 -62 46 -68 49 -357 156 -344 126 -883 344 -897 363 -7 9 -13 36 -13 61 0 24 -5 85 -11 134 -11 82 -15 92 -47 125 -38 37 -123 80 -212 105 -197 56 -575 81 -850 56z m670 -83 c230 -35 370 -93 370 -153 0 -120 -246 -250 -555 -292 -293 -41 -561 -14 -798 79 -132 51 -208 104 -237 165 -21 43 -21 47 -5 71 34 52 217 109 428 133 50 6 106 13 122 15 76 11 575 -3 675 -18z m-1223 -293 c53 -52 216 -133 328 -162 44 -11 131 -28 193 -38 93 -14 111 -20 106 -33 -16 -39 -24 -93 -24 -179 l0 -94 -73 6 c-135 10 -364 84 -472 152 -63 40 -119 102 -134 148 -9 26 -9 61 -1 137 5 56 10 112 11 124 0 21 0 21 12 1 7 -11 31 -39 54 -62z m1653 -72 c10 -118 9 -126 -11 -168 -60 -123 -311 -229 -639 -268 l-45 -5 2 -1583 2 -1582 -82 -82 c-45 -46 -86 -83 -92 -83 -6 0 -48 38 -95 85 l-84 85 -1 622 c0 343 2 855 6 1138 4 283 10 763 13 1066 3 310 10 563 15 577 19 49 44 57 188 57 300 0 569 70 727 191 28 21 57 48 64 59 7 12 15 20 17 18 2 -2 9 -59 15 -127z m397 -214 c197 -79 448 -177 558 -217 110 -40 225 -85 255 -100 109 -55 184 -150 255 -326 47 -114 66 -192 135 -534 92 -458 221 -1088 265 -1295 73 -343 82 -411 115 -860 12 -151 13 -1122 2 -1129 -5 -3 -31 2 -58 10 -68 21 -263 29 -353 15 -40 -6 -101 -21 -134 -32 -55 -18 -62 -19 -72 -5 -26 35 -77 248 -120 501 -25 149 -66 374 -90 500 -75 388 -98 542 -93 623 4 53 0 90 -13 135 -10 34 -39 134 -65 222 -82 287 -105 358 -113 349 -4 -5 -13 -99 -20 -209 -6 -110 -16 -277 -22 -371 -12 -183 -10 -222 35 -879 31 -453 44 -685 56 -995 11 -277 21 -463 50 -930 21 -335 58 -1006 85 -1515 30 -594 46 -887 60 -1140 15 -260 47 -917 85 -1730 11 -236 33 -713 50 -1060 16 -346 32 -694 35 -772 l6 -143 -26 -24 c-77 -71 -333 -168 -540 -205 -189 -33 -302 -41 -740 -51 -225 -5 -470 -14 -542 -20 -359 -27 -393 -29 -568 -19 -99 5 -225 14 -280 19 -55 5 -273 14 -485 20 -405 11 -513 18 -700 50 -189 32 -382 97 -488 164 -75 47 -73 37 -57 346 8 151 22 374 30 495 9 121 24 373 35 560 22 368 57 913 65 1010 3 33 10 134 15 225 9 155 20 325 55 885 43 691 133 1994 190 2745 8 107 22 290 30 405 8 116 24 320 35 455 11 135 29 389 40 565 27 436 38 585 57 830 27 339 22 1275 -7 1275 -5 0 -15 -21 -24 -47 -27 -79 -124 -532 -131 -613 -10 -116 -49 -327 -104 -561 -63 -272 -80 -351 -136 -639 -40 -207 -103 -461 -118 -476 -2 -3 -32 4 -65 15 -136 46 -360 53 -490 16 -34 -10 -65 -15 -69 -11 -10 10 15 1026 32 1241 28 371 33 413 90 648 30 126 84 367 120 535 35 169 84 402 109 517 25 116 64 300 86 410 57 276 86 384 136 497 69 160 154 263 261 317 23 11 142 60 265 107 123 47 362 142 531 210 169 68 314 124 321 124 8 0 18 -19 25 -44 35 -141 273 -268 601 -322 52 -8 97 -17 99 -20 3 -2 -1 -419 -7 -927 -7 -507 -12 -1212 -12 -1567 l0 -645 97 -97 c54 -54 102 -98 108 -98 6 0 52 42 103 93 l92 92 0 1125 c0 619 1 1330 2 1580 l3 455 35 3 c136 11 361 72 470 127 119 61 190 144 190 223 0 18 2 32 4 32 2 0 165 -65 363 -143z m1518 -4463 c28 -9 56 -22 63 -28 9 -9 14 -79 19 -251 5 -211 4 -239 -9 -228 -29 24 -142 43 -265 43 -120 0 -216 -14 -300 -44 -34 -12 -42 -12 -46 -1 -3 7 -9 114 -13 237 l-7 225 54 21 c50 20 108 34 184 46 64 10 270 -3 320 -20z m-5145 -8 c30 -9 72 -23 93 -32 33 -15 37 -21 37 -53 0 -51 -21 -394 -25 -408 -3 -8 -21 -6 -65 8 -144 45 -397 47 -519 6 l-43 -15 6 216 c4 119 10 225 12 234 5 18 73 44 152 58 68 13 287 4 352 -14z m-80 -476 c36 -6 89 -18 119 -26 46 -13 52 -17 40 -29 -46 -46 -318 -66 -446 -32 -91 24 -138 46 -126 58 32 32 279 50 413 29z m5206 -10 c23 -5 54 -14 69 -20 28 -11 28 -11 7 -26 -76 -53 -362 -76 -489 -39 -77 22 -97 40 -58 55 119 45 338 59 471 30z" />
                   <path d="M3965 12338 c-2 -7 -6 -235 -10 -507 l-7 -493 104 -100 103 -100 380 6 380 6 91 97 c80 85 93 104 98 142 10 72 7 914 -4 931 -8 13 -65 16 -367 22 -601 11 -763 10 -768 -4z m659 -18 c247 -6 451 -12 454 -14 3 -4 5 -159 3 -231 -1 -13 -69 -15 -551 -15 l-550 0 0 128 c0 71 3 132 7 135 8 9 100 9 637 -3z m457 -294 c2 -2 3 -153 1 -334 l-3 -331 -80 -88 c-44 -48 -92 -91 -105 -95 -14 -4 -183 -10 -377 -13 l-352 -7 -92 93 -93 92 0 344 0 343 548 0 c302 0 551 -2 553 -4z" />
                </g>

                {/* --- INTERACTIVE OVERLAYS (Visual Guides) --- */}
                <g>
                    {/* Length (الطول) */}
                    {isEnabled('length') && (
                        <>
                            <line x1="140" y1="140" x2="140" y2="1300" stroke={strokeColor('length')} strokeWidth={strokeWidth('length')} opacity={opacity('length')} strokeDasharray="15,10" />
                            <text x="50" y="800" {...textProps('length')}>{getLabel('length', t('length'))}</text>
                        </>
                    )}

                    {/* Shoulder (الكتف) */}
                    {isEnabled('shoulder') && (
                        <>
                            <line x1="140" y1="145" x2="570" y2="145" stroke={strokeColor('shoulder')} strokeWidth={strokeWidth('shoulder')} opacity={opacity('shoulder')} strokeDasharray="10,5" />
                            <text x="352" y="185" textAnchor="middle" {...textProps('shoulder')}>{getLabel('shoulder', t('shoulder'))}</text>
                        </>
                    )}

                    {/* Chest (الصدر) */}
                    {isEnabled('chest') && (
                        <>
                            <line x1="200" y1="450" x2="504" y2="450" stroke={strokeColor('chest')} strokeWidth={strokeWidth('chest')} opacity={opacity('chest')} strokeDasharray="10,5" />
                            <text x="352" y="420" textAnchor="middle" {...textProps('chest')}>{getLabel('chest', t('chest'))}</text>
                        </>
                    )}

                    {/* Placket Length (المرد) */}
                    {isEnabled('placketLength') && (
                        <>
                            <line x1="352" y1="140" x2="352" y2="450" stroke={strokeColor('placketLength')} strokeWidth={strokeWidth('placketLength')} opacity={opacity('placketLength')} strokeDasharray="15,10" />
                            <text x="352" y="300" textAnchor="start" {...textProps('placketLength')}>{getLabel('placketLength', t('placketLength'))}</text>
                        </>
                    )}

                    {/* Belly (البطن) */}
                    {isEnabled('belly') && (
                        <>
                            <line x1="200" y1="600" x2="504" y2="600" stroke={strokeColor('belly')} strokeWidth={strokeWidth('belly')} opacity={opacity('belly')} strokeDasharray="10,5" />
                            <text x="352" y="570" textAnchor="middle" {...textProps('belly')}>{getLabel('belly', t('belly'))}</text>
                        </>
                    )}

                    {/* Waist/Hips (الورك/الخصر) */}
                    {isEnabled('hips') && (
                        <>
                            <line x1="200" y1="750" x2="504" y2="750" stroke={strokeColor('hips')} strokeWidth={strokeWidth('hips')} opacity={opacity('hips')} strokeDasharray="10,5" />
                            <text x="352" y="720" textAnchor="middle" {...textProps('hips')}>{getLabel('hips', t('hips'))}</text>
                        </>
                    )}

                    {/* Khatwa (وسع الأسفل) */}
                    {isEnabled('khatwa') && (
                        <>
                            <line x1="150" y1="1300" x2="554" y2="1300" stroke={strokeColor('khatwa')} strokeWidth={strokeWidth('khatwa')} opacity={opacity('khatwa')} strokeDasharray="10,5" />
                            <text x="352" y="1340" textAnchor="middle" {...textProps('khatwa')}>{getLabel('khatwa', t('khatwa'))}</text>
                        </>
                    )}

                    {/* Neck (الرقبة) */}
                    {isEnabled('neck') && (
                        <>
                            <ellipse cx="352" cy="110" rx="70" ry="30" fill="none" stroke={strokeColor('neck')} strokeWidth={strokeWidth('neck')} opacity={opacity('neck')} />
                            <text x="352" y="60" textAnchor="middle" {...textProps('neck')}>{getLabel('neck', t('neck'))}</text>
                        </>
                    )}

                    {/* --- DISTINCT ARM SECTIONS --- */}

                    {/* 1. Kom/Sleeve Length (الكم) */}
                    {isEnabled('kom') && (
                        <>
                            <line x1="570" y1="140" x2="660" y2="680" stroke={strokeColor('kom')} strokeWidth={strokeWidth('kom')} opacity={opacity('kom')} strokeDasharray="10,5" />
                            <text x="680" y="550" {...textProps('kom')}>{getLabel('kom', t('kom'))}</text>
                        </>
                    )}

                    {/* 2. Mafsal (العضد) */}
                    {isEnabled('mafsal') && (
                        <>
                            <line x1="570" y1="440" x2="630" y2="420" stroke={strokeColor('mafsal')} strokeWidth={strokeWidth('mafsal')} opacity={opacity('mafsal')} strokeLinecap="round" />
                            <text x="580" y="340" textAnchor="start" {...textProps('mafsal')}>{getLabel('mafsal', t('mafsal'))}</text>
                        </>
                    )}

                    {/* 3. Wrist (المعصم) */}
                    {isEnabled('wrist') && (
                        <>
                            <circle cx="660" cy="680" r="35" fill="none" stroke={strokeColor('wrist')} strokeWidth={strokeWidth('wrist')} opacity={opacity('wrist')} />
                            <text x="660" y="780" textAnchor="middle" {...textProps('wrist')}>{getLabel('wrist', t('wrist'))}</text>
                        </>
                    )}
                    
                    {/* Kabk (Legacy/Visual) */}
                    {isEnabled('kabk') && (
                     <circle cx="660" cy="680" r="45" fill="none" stroke={strokeColor('kabk')} strokeWidth={strokeWidth('kabk')} opacity={opacity('kabk')} strokeDasharray="5,3" />
                    )}
                </g>
            </svg>
        </div>
    );
};
