;; bb art/threads.clj > src/assets/threads.svg
(require '[clojure.string :as str])

(defn coords [& xs] (str/join " " (map #(Math/round (double %)) xs)))

(defn glyph [id f]
  (println (str "<symbol id=\"" id "\" viewBox=\"0 0 320 140\" fill=\"none\">"))
  (doseq [k [-1 1] i (range 20)]
    (println (str "<path stroke=\"" (if (= k -1) "currentColor" "#4782ff") "\" stroke-width=\"1.25\" d=\"" (f k i) "\"/>")))
  (println "</symbol>"))

(println "<svg xmlns=\"http://www.w3.org/2000/svg\">")
(glyph "coordination" (fn [k i] (str "M" (coords 4 (+ 70 (* k 3 i))) "C" (coords 152 (+ 70 (* k 6 i)) 168 (- 70 (* k 6 i)) 316 (- 70 (* k 3 i))))))
(glyph "delegation" (fn [k i] (str "M" (coords 4 (+ 70 (* k 1.4 i))) "C" (coords 182 (+ 70 (* k -4 i)) 140 (+ 70 (* k 3 i)) 316 (+ 70 (* k (+ 13 (* 2.8 i))))))))
(glyph "discovery" (fn [k i] (str "M" (coords 4 (+ 70 (* k 3 i))) "Q" (coords 110 (- 70 (* k 5 i)) 155 70) "T" (coords 316 (+ 70 (* k 3 i))))))
(glyph "networks" (fn [k i] (str "M" (coords 4 (+ 70 (* k i))) "C" (coords 130 (+ 70 (* k i 10)) 190 (- 70 (* k i 10)) 316 (+ 70 (* k i))))))
(glyph "guide" (fn [k i] (str "M" (coords 8 (+ 55 (* k 2 i))) "l86 34 60 -38 87 31 70 -25")))
(glyph "architecture" (fn [k i] (let [y (+ 70 (* k (+ 4 (* i 1.7))))] (str "M" (coords 8 y) "l152 -31 152 31 -152 31Z"))))
(glyph "lab" (fn [k i] (str "M" (coords 4 (+ 70 (* k 3 i))) "Q" (coords 155 (- 70 (* k 9 i)) 316 (+ 70 (* k 3 i))))))
(glyph "runtime" (fn [k i] (str "M" (coords 4 (+ 70 (* k 3 i))) "C" (coords 188 (+ 70 (* k 3 i)) 132 (- 70 (* k i)) 316 (- 70 (* k i))))))
(println "</svg>")
