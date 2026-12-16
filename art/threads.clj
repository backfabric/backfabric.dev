;; bb art/threads.clj > src/assets/threads.svg
;; All three bundles pass through the same two hubs. The middle pins spread
;; the work across roles; the display labels live in the HTML, not in the art.
(require '[clojure.string :as str])

(defn coords [& xs] (str/join " " (map #(Math/round (double %)) xs)))

(defn strand [x y phase i]
  (let [a (+ phase (* 2 Math/PI (/ i 72)))
        s (Math/sin a) c (Math/cos a)
        twist (Math/sin (+ (* a 2) phase))
        pin (* 5 s)]
    (str "M" (coords -10 (+ 138 (* 80 phase) (* 64 c)))
         "C" (coords 118 (+ 45 (* 105 phase) (* 75 s)) 178 (+ 228 (* 52 c)) 288 (+ 210 pin))
         "C" (coords (+ 460 (* 70 s)) (+ 188 (* 104 c)) (- x 140 (* 35 c)) (+ y (* 68 s) (* 14 twist)) x (+ y pin))
         "C" (coords (+ x 140 (* 52 c)) (+ y (* -84 s)) (+ 1010 (* 58 s)) (+ 170 (* 100 c)) 1181 (+ 145 pin))
         "C" (coords 1304 (+ 132 (* 42 c)) 1350 (+ 240 (* -88 phase) (* 95 s)) 1452 (+ 240 (* -91 phase) (* 64 c))))))

(defn bundle [id x y phase color light]
  (println (str "<symbol id=\"" id "\" viewBox=\"0 0 1440 360\" preserveAspectRatio=\"none\">"))
  (println (str "<linearGradient id=\"" id "-ink\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" x2=\"1440\">"))
  (doseq [[position ink opacity] [[0 color 0.16] [19 light 0.95] [30 color 0.72]
                                 [(- (/ x 14.4) 3) light 0.86] [(+ (/ x 14.4) 4) color 0.9]
                                 [69 color 0.65] [82 light 1] [100 color 0.25]]]
    (println (str "<stop offset=\"" (int position) "%\" stop-color=\"" ink "\" stop-opacity=\"" opacity "\"/>")))
  (println (str "</linearGradient><g fill=\"none\" stroke=\"url(#" id "-ink)\">"))
  (doseq [i (range 72)]
    (println (str "<path opacity=\"" (if (zero? (mod i 6)) ".92" ".43") "\" d=\"" (strand x y phase i) "\"/>")))
  (println "</g></symbol>"))

(defn glyph [id f]
  (println (str "<symbol id=\"" id "\" viewBox=\"0 0 320 140\" fill=\"none\">"))
  (doseq [k [-1 1] i (range 20)]
    (println (str "<path stroke=\"" (if (= k -1) "currentColor" "#ff804d") "\" stroke-width=\"1.25\" d=\"" (f k i) "\"/>")))
  (println "</symbol>"))

(println "<svg xmlns=\"http://www.w3.org/2000/svg\">")
(bundle "code" 648 63 0.1 "#ff4818" "#d23c0e")
(bundle "tests" 763 182 0.94 "#596cb2" "#222448")
(bundle "docs" 864 297 1.85 "#101214" "#24252a")
(glyph "coordination" (fn [k i] (str "M" (coords 4 (+ 70 (* k 3 i))) "C" (coords 152 (+ 70 (* k 6 i)) 168 (- 70 (* k 6 i)) 316 (- 70 (* k 3 i))))))
(glyph "delegation" (fn [k i] (str "M" (coords 4 (+ 70 (* k 1.4 i))) "C" (coords 182 (+ 70 (* k -4 i)) 140 (+ 70 (* k 3 i)) 316 (+ 70 (* k (+ 13 (* 2.8 i))))))))
(glyph "discovery" (fn [k i] (str "M" (coords 4 (+ 70 (* k 3 i))) "Q" (coords 110 (- 70 (* k 5 i)) 155 70) "T" (coords 316 (+ 70 (* k 3 i))))))
(glyph "networks" (fn [k i] (str "M" (coords 4 (+ 70 (* k i))) "C" (coords 130 (+ 70 (* k i 10)) 190 (- 70 (* k i 10)) 316 (+ 70 (* k i))))))
(glyph "guide" (fn [k i] (str "M" (coords 8 (+ 55 (* k 2 i))) "l86 34 60 -38 87 31 70 -25")))
(glyph "architecture" (fn [k i] (let [y (+ 70 (* k (+ 4 (* i 1.7))))] (str "M" (coords 8 y) "l152 -31 152 31 -152 31Z"))))
(glyph "lab" (fn [k i] (str "M" (coords 4 (+ 70 (* k 3 i))) "Q" (coords 155 (- 70 (* k 9 i)) 316 (+ 70 (* k 3 i))))))
(glyph "runtime" (fn [k i] (str "M" (coords 4 (+ 70 (* k 3 i))) "C" (coords 188 (+ 70 (* k 3 i)) 132 (- 70 (* k i)) 316 (- 70 (* k i))))))
(println "</svg>")
