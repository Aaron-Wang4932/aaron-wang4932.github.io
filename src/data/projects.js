// Store screenshots in public/projects. Each image needs a src and descriptive alt text.
export const projects = [
    {
        id: 1,
        status: "done",
        title: "fluentemojikitchen",
        description: "a native Windows emoji picker. send a single emoji or, if you're feeling brave, fuse together two!",
        techStack: ["C#", ".NET 10", "WinUI 3", "XAML"],
        features: [
            "open the picker with a global keyboard shortcut.",
            "filter the emoji catalogue and insert a single emoji into the active app.",
            "represents compatible emoji fusions in an undirected grapho; copy the combined image to system clipboard."
        ],
        images: [
            { src: "/projects/emojikitchen/kitchen_main.png", alt: "Main emoji selection panel for insertion into the previously focused window." },
            { src: "/projects/emojikitchen/kitchen_fuse.png", alt: "Emoji fusion panel to merge two compatible emoji together"}
        ],
        url: "https://github.com/Aaron-Wang4932/fluentemojikitchen"
    },
    {
        id: 2,
        status: "done",
        title: "exploratory paper on error-correcting codes",
        description: "how much extra information does a message need to survive a noisy channel? this paper explores the mathematics behind detecting and correcting errors.",
        techStack: ["LaTeX"],
        features: [
            "introduction — motivates error correction and defines the distance between codewords.",
            "bounds on general codes — connects minimum distance to error correction and compares the sphere-packing, Singleton and Gilbert–Varshamov bounds.",
            "linear codes — uses generator matrices, cosets and syndromes to explain how Hamming codes work, then introduces dual codes.",
            "Golay codes — explores the perfect and extended binary Golay codes and walks through decoding the extended code."
        ],
        images: [],
        url: "https://github.com/Aaron-Wang4932/ecc-paper/blob/main/An_Exploration_of_the_Basics_of_Error_Correcting_Codes_Aaron_Amy_Jolie.pdf"
    },
    {
        id: 3,
        status: "done",
        title: "deepfake detection",
        description: "a comparison of classical machine learning models for distinguishing real images from deepfakes.",
        techStack: ["Python", "scikit-learn", "NumPy", "pandas", "Matplotlib", "Jupyter"],
        features: [
            "compare classifiers, such as logistic regression, random forests, CNN, on deepfake images",
            "tune model settings using cross-validation.",
            "use confusion matrices to separate missed deepfakes from false positives."
        ],
        images: [
            { src: "https://raw.githubusercontent.com/JolieeZhuu/deepfake-detector/refs/heads/main/random-forest/rf_hyperparameter_analysis.png", alt: "Example of Random Forest hyperparameter comparison" },
            { src: "https://raw.githubusercontent.com/JolieeZhuu/deepfake-detector/refs/heads/main/random-forest/rf_confusion_matrix.png", alt: "Example of Random Forest confusion matrix" },
        ],
        url: "https://github.com/JolieeZhuu/deepfake-detector"
    },
    {
        id: 4,
        status: "done",
        title: "taam inventory management system",
        description: "android application which allows users to view toronto asian art museum (taam) artifacts online and allows admins to add, edit, and delete artifacts (cscb07 course project) ",
        techStack: ["java", "gradle", "firebase realtime db", "firebase auth", "mockito", "jira", "supabase"],
        features: [
            "sign up or login with secure authentication",
            "admin & general user roles with separate permissions",
            "artifact gallery view, choice of pagination, and choice of search terms",
            "view, like, comment, and save artifacts",
            "admins may edit existing artifacts and moderate user comments",
            "project relies on clean architecture, software design principles (eg. OOP), robust testing, and clean UI/UX"
        ],
        images: [
            { src: "/projects/taam/taam_login.png", alt: "TAAM App Login Page"},
            { src: "/projects/taam/taam_mainpage.png", alt: "TAAM App Main Page to view all artifacts"},
            { src: "/projects/taam/taam_artifact.png", alt: "TAAM detailed artifact view"},
            { src: "/projects/taam/taam_comments.png", alt: "TAAM App artifact comments"}
        ],
        url: "https://github.com/Semyazi/B07LegendaryProject"
    },
    {
        id: 5,
        status: "wip",
        title: "portfolio website",
        description: "the site you're on right now. a undertale/deltarune-inspired site to house my projects and my quirkiness.",
        techStack: ["JavaScript", "React", "Vite", "Tailwind CSS", "Canvas"],
        features: [
            "draw a pixel-art sunset and other scenes :)",
            "browse projects without losing your place in the scene.",
            "save a reduced-motion preference across visits."
        ],
        images: [
            { src: "/projects/portfolio/sunset.png", alt: "Portfolio home with the project list beside a pixel-art sunset." }
        ],
        url: "https://github.com/Aaron-Wang4932/aaron-wang4932.github.io"
    },
    {
        id: 6,
        status: "wip",
        title: "gesture macros",
        description: "a desktop app in progress that turns hand gestures in front of a webcam into computer macros.",
        techStack: [], // Add the implementation languages and libraries when confirmed.
        features: [
            "planned startup mode so the app is ready when you sign in.",
            "trigger a desktop macro with a hand gesture captured by the webcam."
        ],
        images: [],
        url: ""
    }
];
