import React from 'react';

export default function StarryCoupleScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 500 260"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Anime boy lying on grass and girl sitting beside him looking at the starry night sky"
    >
      <defs>
        {/* Subtle ground contact shadow */}
        <ellipse id="groundShadow" cx="250" cy="235" rx="200" ry="12" />
        <linearGradient id="boyShirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E6E1D6" />
          <stop offset="65%" stopColor="#D8D2C5" />
          <stop offset="100%" stopColor="#9EA09B" />
        </linearGradient>
        <linearGradient id="boyPantsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1B2838" />
          <stop offset="100%" stopColor="#0D141F" />
        </linearGradient>
        <linearGradient id="girlSweaterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E8E0D2" />
          <stop offset="60%" stopColor="#DDD4C4" />
          <stop offset="100%" stopColor="#A6A096" />
        </linearGradient>
        <linearGradient id="girlHairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#182232" />
          <stop offset="50%" stopColor="#0B1018" />
          <stop offset="100%" stopColor="#06090F" />
        </linearGradient>
      </defs>

      {/* Soft ambient grass shadow beneath both characters */}
      <ellipse cx="145" cy="236" rx="115" ry="10" fill="#091511" opacity="0.55" />
      <ellipse cx="355" cy="236" rx="68" ry="10" fill="#091511" opacity="0.6" />

      {/* =================================================================== */}
      {/* BOY: Lying on his back on the left, head left, legs stretched right */}
      {/* =================================================================== */}
      <g id="anime-boy">
        {/* Right arm resting flat along his side */}
        <path
          d="M115 212 C135 218 158 224 176 226 C181 227 183 231 178 233 C162 234 134 228 112 222 Z"
          fill="#D8D2C5"
        />
        {/* Boy's resting hand */}
        <path
          d="M176 226 C182 225 188 228 187 232 C185 235 178 234 175 232 Z"
          fill="#E3C4AC"
        />

        {/* Stretched Legs & Dark Navy Trousers */}
        <path
          d="M158 202 C182 201 215 207 248 214 L245 228 C212 226 182 226 156 224 Z"
          fill="url(#boyPantsGrad)"
        />
        {/* Second leg slightly behind for depth */}
        <path
          d="M162 197 C190 194 220 201 254 209 L251 220 C220 216 190 212 162 212 Z"
          fill="#101824"
        />
        {/* Moonlight rim on top edge of trousers */}
        <path
          d="M163 197 C192 194 220 201 252 208"
          stroke="#A5C9E1"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Boy's Sneakers */}
        <g id="boy-sneakers">
          {/* Far sneaker */}
          <path
            d="M250 208 L266 202 C271 200 274 205 272 212 L268 221 L248 218 Z"
            fill="#B8C0C4"
          />
          {/* Near sneaker */}
          <path
            d="M244 214 L262 207 C268 205 272 211 269 219 L264 229 L242 227 Z"
            fill="#CFD4D6"
          />
          <path d="M243 226 L264 228" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M246 214 L262 207"
            stroke="#A5C9E1"
            strokeOpacity="0.5"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        {/* Boy's Torso (Breathing) */}
        <g className="animate-torso-breathe">
          {/* Cream/Off-white collared shirt */}
          <path
            d="M84 196 C96 184 128 184 162 196 C166 204 164 218 158 224 C132 225 104 222 82 214 C78 208 80 200 84 196 Z"
            fill="url(#boyShirtGrad)"
          />
          {/* Shirt collar & shading folds */}
          <path
            d="M85 196 L96 192 L93 206 Z"
            fill="#EAE5DA"
            stroke="#9EA09B"
            strokeWidth="0.8"
          />
          <path
            d="M114 194 C122 202 134 206 148 204"
            stroke="#9EA09B"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Moonlight rim on shirt chest/shoulder */}
          <path
            d="M86 193 C105 184 134 185 160 195"
            stroke="#A5C9E1"
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>

        {/* Boy's Neck & Face Profile (Looking up at sky) */}
        <path
          d="M74 196 L87 195 L86 206 L74 205 Z"
          fill="#D4B299"
        />
        <path
          d="M54 192 C52 178 64 170 76 174 C83 177 86 185 83 194 C78 201 64 202 54 192 Z"
          fill="#E3C4AC"
        />
        {/* Nose/chin silhouette pointing upward */}
        <path
          d="M62 175 L64 169 L69 173"
          fill="#E3C4AC"
        />

        {/* Boy's Messy Anime Hair */}
        <g className="animate-hair-wind">
          <path
            d="M42 206 C38 194 42 180 54 174 C58 168 68 168 74 173 C82 174 88 180 86 188 C80 183 72 182 65 185 C58 188 55 198 58 207 C51 209 45 208 42 206 Z"
            fill="#0D131C"
          />
          {/* Messy hair tufts */}
          <path d="M46 184 L36 180 L45 190 Z" fill="#0D131C" />
          <path d="M52 175 L46 167 L58 173 Z" fill="#0D131C" />
          <path d="M64 171 L62 163 L70 170 Z" fill="#0D131C" />
          {/* Moonlight edge highlight on hair */}
          <path
            d="M47 178 C55 170 68 168 79 174"
            stroke="#4A6B82"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M52 172 C62 167 74 169 83 176"
            stroke="#A5C9E1"
            strokeOpacity="0.45"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* =================================================================== */}
      {/* GIRL: Sitting beside him on the right, hugging knees, gazing at sky */}
      {/* =================================================================== */}
      <g id="anime-girl">
        {/* Flowing Dark Hair Cascading Down Her Back (Animated Wind Sway) */}
        <g className="animate-hair-wind">
          <path
            d="M342 108 C326 116 312 142 308 174 C305 196 308 214 316 222 C324 216 328 198 332 178 C336 154 344 134 352 122 Z"
            fill="url(#girlHairGrad)"
          />
          {/* Loose wind-blown hair strands */}
          <path
            d="M314 148 C302 162 296 184 300 202 C304 190 309 172 316 158 Z"
            fill="#0B1018"
          />
          <path
            d="M336 112 C320 128 310 156 308 186"
            stroke="#A5C9E1"
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        {/* Dark Skirt / Pants tucked under knees */}
        <path
          d="M332 186 L378 184 L388 218 L342 222 C332 214 328 200 332 186 Z"
          fill="#111827"
        />

        {/* Girl's Sneakers */}
        <g id="girl-sneakers">
          <path
            d="M366 218 L392 214 C397 214 400 220 398 226 L366 228 Z"
            fill="#CBD5E1"
          />
          <path d="M366 227 L397 225" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M368 218 L391 214"
            stroke="#A5C9E1"
            strokeOpacity="0.45"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>

        {/* Girl's Torso & Pulled-Up Knees (Breathing) */}
        <g className="animate-torso-breathe">
          {/* Cozy Beige/Cream Sweater */}
          <path
            d="M336 132 C346 126 360 128 366 142 C372 158 372 180 364 194 L330 194 C326 172 328 148 336 132 Z"
            fill="url(#girlSweaterGrad)"
          />
          {/* Pulled-up knees in sweater/pants */}
          <path
            d="M362 156 C378 146 394 152 396 168 C398 186 388 206 372 214 L352 198 Z"
            fill="#1E293B"
          />
          {/* Arm wrapped tightly around her knees */}
          <path
            d="M346 142 C356 154 370 166 386 168 C391 169 392 177 386 179 C366 180 348 168 338 152 Z"
            fill="#DDD4C4"
            stroke="#A6A096"
            strokeWidth="0.9"
          />
          {/* Soft sweater folds */}
          <path
            d="M340 162 C348 168 356 172 364 172"
            stroke="#A6A096"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Clasped hands on knee */}
          <path
            d="M384 167 C390 166 394 170 393 175 C391 179 385 179 382 176 Z"
            fill="#E6C7B2"
          />
          {/* Moonlight rim light on shoulder & knees */}
          <path
            d="M338 132 C350 127 362 132 367 146"
            stroke="#A5C9E1"
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M366 154 C380 146 393 152 395 166"
            stroke="#A5C9E1"
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>

        {/* Girl's Neck & Face Profile (Gazing slightly upward/right) */}
        <path d="M344 120 L354 122 L352 134 L342 132 Z" fill="#D9B69E" />
        <path
          d="M346 98 C356 96 367 104 367 115 C367 123 360 128 351 126 C343 124 340 110 346 98 Z"
          fill="#E6C7B2"
        />
        {/* Subtle nose profile */}
        <path d="M366 111 L370 114 L366 117" fill="#E6C7B2" />

        {/* Girl's Head Hair & Bangs */}
        <path
          d="M338 112 C336 96 348 88 360 92 C368 95 372 103 368 110 C362 105 354 104 348 110 C345 115 344 120 346 125 C340 122 338 117 338 112 Z"
          fill="#0B1018"
        />
        {/* Moonlight rim on top of girl's head */}
        <path
          d="M341 97 C349 89 361 89 368 97"
          stroke="#A5C9E1"
          strokeOpacity="0.5"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
