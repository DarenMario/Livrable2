// ======================================
// 1. RECUPERATION DES ELEMENTS HTML
// ======================================

// Récupère le bouton qui permet d'ouvrir et de fermer le menu des transformations.
const btnTransformation = document.getElementById("btnTransformation");

// Récupère le sous-menu contenant la liste des transformations disponibles.
const menuTransformation = document.getElementById("menu_Transformation");

// Récupère la flèche qui indique si le sous-menu est ouvert ou fermé.
const fleche = document.getElementById("fleche");

// Récupère la zone de dessin (Canvas) dans laquelle le polygone sera représenté.
const canvas = document.getElementById("canvas");

// Récupère le contexte de dessin en 2D du Canvas.
// Il permet de tracer des lignes, des formes, des points et du texte.
const ctx = canvas.getContext("2d");

// Récupère le champ de saisie dans lequel l'utilisateur entre les coordonnées des sommets.
const pointsInput = document.getElementById("pointsInput");

// Récupère le bouton qui permet de dessiner le polygone après la saisie des coordonnées.
const drawBtn = document.getElementById("drawBtn");

// Récupère la zone qui affichera un message de confirmation ou une erreur concernant les coordonnées.
const pointMessage = document.getElementById("pointMessage");

// Récupère le titre du panneau qui affichera le nom de la transformation sélectionnée.
const transformTitle = document.getElementById("transformTitle");

// Récupère la zone dans laquelle seront créés les champs de saisie des paramètres.
const parameters = document.getElementById("parameters");

// Récupère le bouton qui permet d'appliquer la transformation sélectionnée.
const applyBtn = document.getElementById("applyBtn");

// Récupère la zone d'affichage de la matrice de transformation résultante.
const matrixDisplay = document.getElementById("matrixDisplay");

// Récupère la zone qui affichera la matrice résultant de la composition des transformations.
const compositionDisplay = document.getElementById("compositionDisplay");

// Récupère la liste HTML dans laquelle seront affichées les transformations effectuées.
const historyList = document.getElementById("historyList");

// Récupère le bouton permettant de réinitialiser les transformations.
const resetBtn = document.getElementById("resetBtn");


// ======================================
// 2. VARIABLES PRINCIPALES
// ======================================

// Tableau qui stocke les coordonnées initiales des sommets du polygone.
// Chaque point est représenté par un objet contenant deux propriétés : x et y.
let originalPoints = [];

// Tableau qui stocke les coordonnées des sommets après l'application des transformations.
// Ces coordonnées seront recalculées à chaque nouvelle transformation.
let transformedPoints = [];

// Stocke la matrice de transformation résultante.
// Au départ, elle est initialisée avec la matrice identité, qui ne modifie aucun point.
let currentMatrix = identityMatrix();

// Stocke le type de transformation choisi par l'utilisateur.
// La valeur null signifie qu'aucune transformation n'a encore été sélectionnée.
let selectedTransform = null;

// Tableau qui conserve les transformations effectuées ainsi que leurs paramètres.
// Il permettra d'afficher l'historique des opérations.
let history = [];


// ======================================
// 3. MATRICE IDENTITE
// ======================================

function identityMatrix() {

    // Retourne une matrice identité de dimension 3 × 3.
    // Les éléments de la diagonale principale valent 1 et les autres valent 0.
    // Cette matrice ne modifie pas les coordonnées d'un point.
    return [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1]
    ];

}


// ======================================
// 4. MULTIPLICATION DE DEUX MATRICES
// ======================================

function multiplyMatrices(A, B) {

    // Initialise une matrice résultat de dimension 3 × 3 remplie de zéros.
    // Elle recevra le résultat de la multiplication des matrices A et B.
    let result = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];

    // Parcourt les lignes de la première matrice A.
    for (let i = 0; i < 3; i++) {

        // Parcourt les colonnes de la deuxième matrice B.
        for (let j = 0; j < 3; j++) {

            // Parcourt les éléments nécessaires au calcul de chaque case du résultat.
            for (let k = 0; k < 3; k++) {

                // Multiplie les éléments correspondants de A et B,
                // puis additionne les produits pour obtenir une valeur de la matrice résultat.
                // Formule : result[i][j] = somme de A[i][k] × B[k][j].
                result[i][j] += A[i][k] * B[k][j];

            }

        }

    }

    // Retourne la matrice obtenue après la multiplication.
    return result;

}


// ======================================
// 5. MULTIPLICATION MATRICE-VECTEUR
// ======================================

function transformPoint(point, matrix) {

    // Transforme les coordonnées du point en vecteur homogène.
    // On ajoute la valeur 1 comme troisième coordonnée afin de représenter
    // les transformations géométriques avec des matrices 3 × 3.
    const vector = [
        point.x,
        point.y,
        1
    ];

    // Initialise un tableau de trois zéros pour stocker le résultat
    // de la multiplication entre la matrice et le vecteur.
    const result = [0, 0, 0];

    // Parcourt les trois lignes de la matrice.
    for (let i = 0; i < 3; i++) {

        // Parcourt les trois coordonnées du vecteur homogène.
        for (let j = 0; j < 3; j++) {

            // Effectue la multiplication matrice-vecteur.
            // Chaque élément du résultat correspond à la somme
            // des produits des éléments d'une ligne de la matrice
            // par les coordonnées du vecteur.
            result[i] += matrix[i][j] * vector[j];

        }

    }

    // Retourne les nouvelles coordonnées du point après transformation.
    // On divise les deux premières coordonnées par la troisième
    // pour revenir aux coordonnées cartésiennes.
    return {
        x: result[0] / result[2],
        y: result[1] / result[2]
    };

}


// ======================================
// 6. CREATION DES MATRICES
// ======================================

function createMatrix(type, values) {

    const k = values.k;
    const a = values.a;
    const b = values.b;
// switch exécute suivant le type de transformation choisi par l'utilisateur
    switch (type) {

        // Echelle horizontale
        case "scaleX":

            return [
                [k, 0, 0],
                [0, 1, 0],
                [0, 0, 1]
            ];


        // Echelle verticale
        case "scaleY":

            return [
                [1, 0, 0],
                [0, k, 0],
                [0, 0, 1]
            ];


        // Translation
        case "translation":

            return [
                [1, 0, a],
                [0, 1, b],
                [0, 0, 1]
            ];


        // Symetrie par rapport a X
        case "symX":

            return [
                [1, 0, 0],
                [0, -1, 0],
                [0, 0, 1]
            ];


        // Symetrie par rapport a Y
        case "symY":

            return [
                [-1, 0, 0],
                [0, 1, 0],
                [0, 0, 1]
            ];


        // Rotation de 90 degres
        case "rotate90":

            return [
                [0, -1, 0],
                [1, 0, 0],
                [0, 0, 1]
            ];


        // Rotation de 180 degres
        case "rotate180":

            return [
                [-1, 0, 0],
                [0, -1, 0],
                [0, 0, 1]
            ];


        // Rotation de 270 degres
        case "rotate270":

            return [
                [0, 1, 0],
                [-1, 0, 0],
                [0, 0, 1]
            ];


        // Homothetie
        case "homothety":

            return [
                [k, 0, 0],
                [0, k, 0],
                [0, 0, 1]
            ];

    }

}


// ======================================
// 7. CREATION DU POLYGONE
// ======================================

function createPolygon() {

    try { // protection du code en cas d'erreurs

        const lines = pointsInput.value.trim().split("\n"); // récupère les coordonnées entrées par l'utilisateurs

        const points = lines.map(line => {

            const coordinates = line.split(/[;,]/).map(Number); // sépare les coordonnées par une virgule ou point virgule, et transforme les valeurs entrées en nombre

            if (
                coordinates.length !== 2 ||
                !coordinates.every(Number.isFinite)
            ) {
                throw new Error("Coordonnées invalides.");
            }

            return {
                x: coordinates[0], // si les valeurs entrées par l'utilisateur sont valides, les points sont crées
                y: coordinates[1]
            };

        });

        if (points.length < 3) {

            throw new Error("Un polygone doit avoir au moins 3 points.");

        }// vérifie si le polygone a au moins trois points

        originalPoints = points; // enregistre les coordonnées initiales du polygone

        resetTransformation(); // restaure le polygone initial

        pointMessage.textContent = "Polygone créé avec succès !";
        pointMessage.style.color = "green";

        drawPolygon();

    } catch (error) { // se déclance quand il y a un problème ou erreur dans le try

        pointMessage.textContent = error.message;
        pointMessage.style.color = "red";

    }

}

drawBtn.addEventListener("click", createPolygon); // dessine le polygone quand l'utilisateur clique


// ======================================
// 8. AFFICHAGE DES PARAMETRES
// ======================================

const transformNames = {

    scaleX: "Échelle horizontale",
    scaleY: "Échelle verticale",
    translation: "Translation",
    symX: "Symétrie par rapport à X",
    symY: "Symétrie par rapport à Y",
    rotate90: "Rotation de 90°",
    rotate180: "Rotation de 180°",
    rotate270: "Rotation de 270°",
    homothety: "Homothétie"

};


function selectTransform(type) {

    selectedTransform = type; // charge le type sélectionné

    transformTitle.textContent = transformNames[type]; 

    parameters.innerHTML = ""; // vide l'ancienne zone de paramètre

    if (type === "scaleX" || type === "scaleY" || type === "homothety") {

        parameters.innerHTML = `
            <label>Facteur k :</label>
            <input type="number" id="paramK" value="2" step="any">
        `;

    }// crée un champs pour le paramètre de l'homothétie et des echelles

    if (type === "translation") {

        parameters.innerHTML = `
            <label>Valeur de a (horizontal) :</label>
            <input type="number" id="paramA" value="2" step="any">

            <label>Valeur de b (vertical) :</label>
            <input type="number" id="paramB" value="2" step="any">
        `;

    }// crée un champs pour insérer les coordonnées pour les vecteurs de la translation

    applyBtn.disabled = false; // active le bouton pour appliquer les transformations

}


// ======================================
// 9. SELECTION DEPUIS LE MENU
// ======================================

document.querySelectorAll("[data-transform]").forEach(button => {

    button.addEventListener("click", () => {

        selectTransform(button.dataset.transform);// detecte le clique sur le bouton et l'envoi à selectTransform()

        document.getElementById("transformPanel")
            .scrollIntoView({ behavior: "smooth" });// Fait défiler automatiquement la page jusqu'au panneau des paramètres

    });

});// connecter les boutons du sous-menu aux transformations correspondantes


// ======================================
// 10. APPLICATION D'UNE TRANSFORMATION
// ======================================

applyBtn.addEventListener("click", () => {

    if (originalPoints.length < 3) {

        alert("Veuillez d'abord créer un polygone.");

        return;

    }// vérifie si un polygone a été crée

    let values = {};

    if (
        selectedTransform === "scaleX" ||
        selectedTransform === "scaleY" ||
        selectedTransform === "homothety"
    ) {

        values.k = Number(document.getElementById("paramK").value);// récupère le paramètre K insérer par l'utilisateur

        if (!Number.isFinite(values.k)) {
            alert("Veuillez saisir un facteur valide.");
            return;
        } // déclenche une alerte si l'utilisateur n'a pas insére le facteur K

    }

    if (selectedTransform === "translation") {

        values.a = Number(document.getElementById("paramA").value);
        values.b = Number(document.getElementById("paramB").value); // récupère les valeurs pour la translation

        if (!Number.isFinite(values.a) || !Number.isFinite(values.b)) {
            alert("Veuillez saisir des coordonnées valides.");
            return;
        } // d'éclenche une alerte si l'utilisateur n'a pas saisi les valeurs pour la translation

    }

    const newMatrix = createMatrix(selectedTransform, values);// crée la matrix suivant la transformation sélection

    // Composition :  nouvelle matrix × Transformation déjà appliquée
    currentMatrix = multiplyMatrices(newMatrix, currentMatrix); 

    // Recalcul les coordonnée depuis le polygone original
    transformedPoints = originalPoints.map(point =>
        transformPoint(point, currentMatrix)
    );

    const description = transformNames[selectedTransform]; // récupère le nom de la transformation

    history.push({
        name: description,
        values: { ...values } // fait une copie des paramètres de la transformation
    }); //ajoute la transformation dans historique

    updateMatrixDisplay(); // met a jour la matrix affichée 
    updateHistory();// met a jour l'historique
    drawPolygon();// redessine le polygone

});


// ======================================
// 11. AFFICHAGE DE LA MATRICE
// ======================================

function displayMatrix(matrix) {

    let html = `<table class="matrix">`;

    matrix.forEach(row => {

        html += "<tr>";

        row.forEach(value => {

            html += `<td>${Number(value.toFixed(4))}</td>`; // limite l'affichage a 4 chiffres après la virgule et ajoute la valeur a une cellule du tableau

        });

        html += "</tr>";

    });

    html += "</table>";

    return html;

}// transforme la matrix en tableau html pour l'affichage de la matrix sur la page


function updateMatrixDisplay() {

    matrixDisplay.innerHTML = displayMatrix(currentMatrix);

    compositionDisplay.innerHTML =
        "<p>Matrice résultante :</p>" +
        displayMatrix(currentMatrix);

} //affiche la matrix résultante sur le site


// ======================================
// 12. HISTORIQUE
// ======================================

function updateHistory() {

    historyList.innerHTML = "";// vide l'historique actuel

    if (history.length === 0) {

        historyList.innerHTML =
            "<li>Aucune transformation effectuée.</li>";

        return;

    }

    history.forEach((operation, index) => { //operation: information d'une tranformation; index: position dans le tableau 

        const item = document.createElement("li");// liste html

        let details = operation.name; // récupère le nom de la transformation

        if (operation.values.k !== undefined) {
            details += ` (k = ${operation.values.k})`;
        }// récupère le facteur k

        if (operation.values.a !== undefined) {
            details += ` (a = ${operation.values.a}, b = ${operation.values.b})`;
        } // récupère les valeurs de la translation

        item.textContent = `${index + 1}. ${details}`;

        historyList.appendChild(item); // ajoute l'élément dns la liste html

    });

}


// ======================================
// 13. DESSIN DU REPERE ET DU POLYGONE
// ======================================

function drawPolygon() {

    const width = canvas.clientWidth;// récupère les dimention du canvas
    const height = canvas.clientHeight;

    const dpr = window.devicePixelRatio || 1;// récupère le rapport entre les pixels physiques et les pixels css de l'écran

    canvas.width = width * dpr; // définis la résolution du canvas 
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);// adapte le déssin a cette résolution

    ctx.clearRect(0, 0, width, height); // efface le déssin précédent

    const allPoints = [
        ...originalPoints,
        ...transformedPoints
    ];// regroupe les coordonnées du polygone original er celles du polygone transformé

    // Détermination automatique de l'échelle
    let maxValue = 5;

    allPoints.forEach(point => {

        maxValue = Math.max(
            maxValue,
            Math.abs(point.x),
            Math.abs(point.y)
        );

    });// parcours tous les points et détermine les plus grandes valeurs absolue de leurs coordonnées

    const scale = Math.min(width, height) / (2 * (maxValue + 1));// calcule le nombre de pixels correspondant à une unité mathématique

    const centerX = width / 2;
    const centerY = height / 2; // détermine le centre pout le repère

    function convertX(x) {
        return centerX + x * scale;
    } // position du coordonéés x sur l'axe horizontale

    function convertY(y) {
        return centerY - y * scale;
    }// position de y sur l'axe verticale


    // Grille
    ctx.strokeStyle = "#e5e5e5";
    ctx.lineWidth = 1; // épaisseur des lignes de la grille

    for (let i = -maxValue; i <= maxValue; i++) {// parcours les valeurs du repère

        ctx.beginPath();// dessine une ligne verticale
        ctx.moveTo(convertX(i), 0);
        ctx.lineTo(convertX(i), height);
        ctx.stroke(); 
        
        ctx.beginPath(); // dessine une ligne horizontale
        ctx.moveTo(0, convertY(i));
        ctx.lineTo(width, convertY(i));
        ctx.stroke();

    }


    // Axes X et Y
    ctx.strokeStyle = "#222831";
    ctx.lineWidth = 2; //épaisseur des axes

    ctx.beginPath();// trace une ligne horizontale
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke(); 

    ctx.beginPath(); // trace une ligne verticale
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke(); 
   

    ctx.fillStyle = "#222831";
    ctx.font = "12px Arial";

    ctx.fillText("X", width - 15, centerY - 10);
    ctx.fillText("Y", centerX + 10, 15);
    ctx.fillText("0", centerX + 5, centerY + 15);


    // Graduations
    for (let i = -maxValue; i <= maxValue; i++) {

        if (i === 0) continue;

        ctx.fillText(i, convertX(i) + 3, centerY + 15);
        ctx.fillText(i, centerX + 5, convertY(i) - 3);

    }


    // Dessin du polygone
    function drawShape(points, color) { // points : coordonnée des sommets; color: la couleur du polygone

        if (points.length < 3) return;

        ctx.beginPath(); // commence un nouveau tracé

        ctx.moveTo(
            convertX(points[0].x),
            convertY(points[0].y)
        ); // position le curseur graphique sur le premier sommmet

        points.forEach(point => {

            ctx.lineTo(
                convertX(point.x),
                convertY(point.y)
            );

        });// relie les sommets entre eux

        ctx.closePath(); // relie le dernier sommet au premier

        ctx.fillStyle = color + "20";
        ctx.fill(); // rempli le polygone avec une couleur transparente

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        ctx.stroke(); // dessine le contour du polygone


        // Sommets
        points.forEach((point, index) => { // parcours les sommets 

            const x = convertX(point.x);
            const y = convertY(point.y);// convertis les coordonnées mathématique en coordonnée graphique

            ctx.fillStyle = color;

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);// point pour le sommet
            ctx.fill();

            ctx.font = "12px Arial";

            ctx.fillText(
                String.fromCharCode(65 + index),
                x + 7,
                y - 7
            );// attribut une lettre a chaque sommet

        });

    }


    drawShape(originalPoints, "#0077cc");
    drawShape(transformedPoints, "#e63946");

}


// ======================================
// 14. REINITIALISATION
// ======================================

function resetTransformation() {

    currentMatrix = identityMatrix();// remplace la matrix résultante par la matrix identité

    transformedPoints = originalPoints.map(point => ({
        x: point.x,
        y: point.y
    }));// copie les coordonnées originales dans les points transformé

    history = [];// vide l'hystorique des transformation
    // actualise les affichages
    updateMatrixDisplay();
    updateHistory();
    drawPolygon(); 

}// réinitialise le polygone


resetBtn.addEventListener("click", resetTransformation); // exécute la fonction lorqu'il y a un clique


// ======================================
// 15. OUVERTURE ET FERMETURE DU MENU
// ======================================

btnTransformation.addEventListener("click", () => {

    menuTransformation.classList.toggle("active");

    fleche.textContent =
        menuTransformation.classList.contains("active")
        ? "▲"
        : "▼";

});// affiche au masque le sous menu


// ======================================
// 16. NAVIGATION DANS LES SECTIONS
// ======================================

document.querySelectorAll("[data-page]").forEach(button => {

    button.addEventListener("click", () => {

        const section = document.getElementById(button.dataset.page);

        section.scrollIntoView({
            behavior: "smooth"
        });

    });

});// navigation


// ======================================
// 17. INITIALISATION
// ======================================

createPolygon();// exécute la fonction de création du polygone

window.addEventListener("resize", drawPolygon);
