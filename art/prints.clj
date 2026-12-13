;; bb art/prints.clj > src/assets/prints.svg
(defn plate [id dimensions & layers]
  (str "<symbol id=\"" id "\" viewBox=\"0 0 " dimensions "\">"
       (apply str layers) "</symbol>"))

;; Four blocks of wood type. The browser inks the letters that count.
;; A widening cut through the lower part of the block lets the paper show.
(def letters
  {"A" "M2 152 34 4H78L110 152H77L72 123H40L35 152ZM45 96H67L56 32Z"
   "B" "M8 4H61Q104 4 104 42Q104 69 84 75Q107 81 107 111Q107 152 63 152H8ZM41 30V63H55Q71 63 71 46Q71 30 55 30ZM41 89V126H57Q74 126 74 107Q74 89 56 89Z"
   "C" "M107 60H74V52Q74 29 57 29Q39 29 39 54V102Q39 127 57 127Q74 127 74 103V95H107V104Q107 154 57 154Q5 154 5 100V56Q5 2 57 2Q107 2 107 52Z"
   "D" "M8 4H55Q106 4 106 59V97Q106 152 55 152H8ZM41 32V124H54Q73 124 73 100V56Q73 32 54 32Z"})

(def screen
  (str "<path stroke=\"none\" fill=\"currentColor\" d=\""
       (apply str (for [i (range 17)]
                    (str "M0 " (+ 49 (* i 6)) "h112v" (float (* 0.25 (inc i))) "H0Z")))
       "\"/>"))

;; Each drawing is a series of impressions. A line at one end can become
;; a fan at the other; replace the endpoints to tell a different story.
(defn strokes [color lines]
  (str "<path fill=\"none\" stroke=\"" color "\" stroke-width=\"3\" d=\""
       (apply str (for [i (range 13)] (str "M" (lines i)))) "\"/>"))

(defn line [& points] (clojure.string/join " " points))
(def ink "currentColor")
(def ochre "#cb5316")

(println "<svg xmlns=\"http://www.w3.org/2000/svg\">")
(doseq [[id outline] letters]
  (println (plate (str "job-" id) "112 156"
                  (str "<path fill-rule=\"evenodd\" d=\"" outline "\"/>") screen)))
(println (plate "coordination" "320 140"
                (strokes ink #(line 10 (+ 5 (* 5 %)) 92 (+ 5 (* 5 %)) 192 (+ 29 (* 7 %)) 310 (+ 29 (* 7 %))))
                (strokes ochre #(line 10 (+ 75 (* 5 %)) 92 (+ 75 (* 5 %)) 192 (+ 25.5 (* 7 %)) 310 (+ 25.5 (* 7 %))))))
(println (plate "delegation" "320 140"
                (strokes ink #(line 12 (+ 44 (* 7 %)) 90 (+ 44 (* 7 %)) 162 (+ 12 (* 7 %))))
                (strokes ochre #(line 184 (+ 12 (* 7 %)) 256 (+ 44 (* 7 %)) 310 (+ 44 (* 7 %))))))
(println (plate "discovery" "320 140"
                (strokes ink #(line 10 (+ 32 (* 6 %)) 136 (+ 32 (* 6 %)) 230 (+ 75 (* 5 %)) 310 (+ 75 (* 5 %))))
                (strokes ochre #(line 136 (+ 32 (* 6 %)) 230 (+ 5 (* 5 %)) 310 (+ 5 (* 5 %))))))
(println (apply plate "guide" "320 140"
                (for [n (range 4) :let [x (+ 6 (* 80 n)) y (- 62 (* 18 n))]]
                  (strokes (if (= n 3) ochre ink) #(line x (+ y (* 6 %)) (+ x 68) (+ y (* 6 %)))))))
(println (plate "lab" "320 140"
                (strokes ink #(line 8 (+ 76 (* 5 %)) 82 (+ 4 (* 5 %)) 155 (+ 76 (* 5 %))))
                (strokes ochre #(line 165 (+ 76 (* 5 %)) 238 (+ 4 (* 5 %)) 312 (+ 76 (* 5 %))))))
(println "</svg>")
