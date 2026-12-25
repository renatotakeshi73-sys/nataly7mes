
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function createGalaxy(container, months, onSelect) {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );

    camera.position.set(0, 9, 17);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
    });

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // LUCES
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.PointLight(0xc58aff, 100, 30);
    scene.add(light);

    // GALAXIA
    const galaxy = new THREE.Group();
    galaxy.position.y = 4.2;
    scene.add(galaxy);

    // PARTICULAS DE LA GALAXIA
    const particleCount = 25000;
    const positions = [];
    const colors = [];

    const colorCenter = new THREE.Color("#fff0ff");
    const colorMiddle = new THREE.Color("#b65cff");
    const colorOuter = new THREE.Color("#416cff");

    for (let i = 0; i < particleCount; i++) {
        const radius = Math.random() * 7.5;
        const arm = i % 4;

        const angle =
            arm * (Math.PI * 2 / 4) +
            radius * 1.15 +
            (Math.random() - 0.5) * 0.8;

        const spread = 0.12 + radius * 0.035;

        const x =
            Math.cos(angle) * radius +
            (Math.random() - 0.5) * spread;

        const z =
            Math.sin(angle) * radius +
            (Math.random() - 0.5) * spread;

        const y =
            (Math.random() - 0.5) *
            (0.12 + radius * 0.045);

        positions.push(x, y, z);

        const color = colorCenter.clone().lerp(
            colorMiddle,
            Math.min(radius / 5, 1)
        );

        color.lerp(
            colorOuter,
            Math.max(0, (radius - 5) / 3)
        );

        colors.push(color.r, color.g, color.b);
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
        "color",
        new THREE.Float32BufferAttribute(colors, 3)
    );

    const material = new THREE.PointsMaterial({
        size: 0.045,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const stars = new THREE.Points(geometry, material);
    galaxy.add(stars);

    // CENTRO LUMINOSO
    const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 32, 32),
        new THREE.MeshBasicMaterial({
            color: "#e6b4ff"
        })
    );

    galaxy.add(core);

    const glow = new THREE.Mesh(
        new THREE.SphereGeometry(1.2, 32, 32),
        new THREE.MeshBasicMaterial({
            color: "#9c3dff",
            transparent: true,
            opacity: 0.12,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );

    galaxy.add(glow);

    // TEXTURA DE BRILLO
    function createGlowTexture() {
        const canvas = document.createElement("canvas");
        canvas.width = 128;
        canvas.height = 128;

        const ctx = canvas.getContext("2d");

        const gradient = ctx.createRadialGradient(
            64, 64, 0,
            64, 64, 64
        );

        gradient.addColorStop(0, "rgba(255,255,255,0.9)");
        gradient.addColorStop(0.25, "rgba(202,120,255,0.5)");
        gradient.addColorStop(1, "rgba(150,50,255,0)");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);

        return new THREE.CanvasTexture(canvas);
    }

    const glowTexture = createGlowTexture();

    // COLORES DE LOS MESES
    const colorsMonths = [
        "#e9a4ff",
        "#a58aff",
        "#70caff",
        "#ff9acb",
        "#bc83ff",
        "#829aff",
        "#ffe0ff"
    ];

    const planets = [];
    const loader = new THREE.TextureLoader();

    // CREAR LOS MESES
    months.forEach((month, index) => {
        const angle = index * (Math.PI * 2 / 7);
        const radius = 3.5 + index * 0.45;

        const monthGroup = new THREE.Group();
        galaxy.add(monthGroup);

        const photoGroup = new THREE.Group();
        monthGroup.add(photoGroup);

        // IMAGEN
        const imageMaterial = new THREE.SpriteMaterial({
            transparent: true,
            depthWrite: false
        });

        const image = new THREE.Sprite(imageMaterial);
        image.scale.set(1.05, 1.05, 1);

        photoGroup.add(image);

        // CARGAR IMAGEN SEGÚN EL NÚMERO DEL MES
        const imageNumber = month.number + 1;
        const extension = imageNumber === 6 ? "jpg" : "jpeg";

        loader.load(
            `./assets/images/mes${imageNumber}.${extension}`,
            (texture) => {
                const original = texture.image;

                // RECORTE CIRCULAR
                const canvas = document.createElement("canvas");
                canvas.width = 512;
                canvas.height = 512;

                const ctx = canvas.getContext("2d");
                const size = 512;

                const scale = Math.max(
                    size / original.width,
                    size / original.height
                );

                const width = original.width * scale;
                const height = original.height * scale;

                ctx.save();

                ctx.beginPath();
                ctx.arc(256, 256, 252, 0, Math.PI * 2);
                ctx.clip();

                ctx.drawImage(
                    original,
                    (size - width) / 2,
                    (size - height) / 2,
                    width,
                    height
                );

                ctx.restore();

                const photoTexture = new THREE.CanvasTexture(canvas);
                photoTexture.colorSpace = THREE.SRGBColorSpace;

                imageMaterial.map = photoTexture;
                imageMaterial.needsUpdate = true;
            },
            undefined,
            () => {
                console.warn(
                    `No se pudo cargar la imagen del mes ${month.number}`
                );
            }
        );

        // BRILLO DE LA FOTO
        const photoGlow = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: glowTexture,
                color: colorsMonths[index],
                transparent: true,
                opacity: 0.9,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );

        photoGlow.scale.set(2, 2, 1);
        photoGlow.position.z = -0.15;
        photoGroup.add(photoGlow);

        // MARCO PRINCIPAL
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.67, 0.035, 12, 64),
            new THREE.MeshBasicMaterial({
                color: colorsMonths[index],
                transparent: true,
                opacity: 0.95
            })
        );

        photoGroup.add(ring);

        // MARCO EXTERIOR
        const outerRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.76, 0.012, 8, 64),
            new THREE.MeshBasicMaterial({
                color: "#ffffff",
                transparent: true,
                opacity: 0.55
            })
        );

        photoGroup.add(outerRing);

        // ETIQUETA
        const labelCanvas = document.createElement("canvas");
        labelCanvas.width = 512;
        labelCanvas.height = 128;

        const ctx = labelCanvas.getContext("2d");

        ctx.font = "bold 48px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = colorsMonths[index];
        ctx.shadowBlur = 20;

        ctx.fillText(`MES ${month.number}`, 256, 64);

        const labelTexture = new THREE.CanvasTexture(labelCanvas);

        const label = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: labelTexture,
                transparent: true,
                depthWrite: false
            })
        );

        label.scale.set(1.7, 0.42, 1);
        label.position.y = -0.95;

        photoGroup.add(label);

        // DATOS DEL MES
        monthGroup.userData.month = month;
        monthGroup.userData.angle = angle;
        monthGroup.userData.radius = radius;
        monthGroup.userData.speed = 0.12 + index * 0.008;
        monthGroup.userData.height = Math.sin(index * 1.4) * 0.5;
        monthGroup.userData.photoGroup = photoGroup;

        planets.push(monthGroup);
    });

    // ESTRELLAS DEL FONDO
    const bgPositions = [];

    for (let i = 0; i < 2500; i++) {
        bgPositions.push(
            (Math.random() - 0.5) * 100,
            (Math.random() - 0.5) * 70,
            (Math.random() - 0.5) * 100
        );
    }

    const bgGeometry = new THREE.BufferGeometry();

    bgGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(bgPositions, 3)
    );

    const bgMaterial = new THREE.PointsMaterial({
        color: "#ffffff",
        size: 0.035,
        transparent: true,
        opacity: 0.7
    });

    const bgStars = new THREE.Points(bgGeometry, bgMaterial);
    scene.add(bgStars);

    // INTERACCIÓN
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let dragging = false;
    let moved = false;
    let previousX = 0;
    let previousY = 0;

    renderer.domElement.addEventListener("pointerdown", (event) => {
        dragging = true;
        moved = false;

        previousX = event.clientX;
        previousY = event.clientY;

        renderer.domElement.setPointerCapture(event.pointerId);
    });

    renderer.domElement.addEventListener("pointermove", (event) => {
        if (!dragging) return;

        const dx = event.clientX - previousX;
        const dy = event.clientY - previousY;

        if (Math.abs(dx) + Math.abs(dy) > 3) {
            moved = true;
        }

        galaxy.rotation.y += dx * 0.008;
        galaxy.rotation.x += dy * 0.008;

        galaxy.rotation.x = THREE.MathUtils.clamp(
            galaxy.rotation.x,
            -1.2,
            1.2
        );

        previousX = event.clientX;
        previousY = event.clientY;
    });

    renderer.domElement.addEventListener("pointerup", (event) => {
        dragging = false;

        if (!moved) {
            const rect = renderer.domElement.getBoundingClientRect();

            pointer.x =
                ((event.clientX - rect.left) / rect.width) * 2 - 1;

            pointer.y =
                -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(pointer, camera);

            const hits = raycaster.intersectObjects(planets, true);

            if (hits.length > 0) {
                let object = hits[0].object;

                while (object && !object.userData.month) {
                    object = object.parent;
                }

                if (object && object.userData.month) {
                    onSelect(object.userData.month);
                }
            }
        }
    });

    renderer.domElement.addEventListener("pointercancel", () => {
        dragging = false;
    });

    // ZOOM
    container.addEventListener("wheel", (event) => {
        event.preventDefault();

        camera.position.z = THREE.MathUtils.clamp(
            camera.position.z + event.deltaY * 0.012,
            4.5,
            30
        );
    }, { passive: false });

    // REDIMENSIONAR
    function resize() {
        camera.aspect =
            container.clientWidth / container.clientHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(
            container.clientWidth,
            container.clientHeight
        );
    }

    window.addEventListener("resize", resize);

    // ANIMACIÓN
    const clock = new THREE.Clock();
    const inverseGalaxyQuaternion = new THREE.Quaternion();

    function animate() {
        requestAnimationFrame(animate);

        const time = clock.getElapsedTime();

        if (!dragging) {
            galaxy.rotation.y += 0.0008;
        }

        inverseGalaxyQuaternion
            .copy(galaxy.quaternion)
            .invert();

        planets.forEach((planet, index) => {
            const data = planet.userData;

            const angle = data.angle + time * data.speed;

            planet.position.x = Math.cos(angle) * data.radius;
            planet.position.z = Math.sin(angle) * data.radius;

            planet.position.y =
                data.height + Math.sin(time * 1.5 + index) * 0.18;

            // MANTENER LAS FOTOS MIRANDO A LA CÁMARA
            data.photoGroup.quaternion
                .copy(inverseGalaxyQuaternion)
                .multiply(camera.quaternion);

            // BRILLO PULSANTE
            const pulse = 1 + Math.sin(time * 2 + index) * 0.08;

            data.photoGroup.children[1].scale.set(
                2 * pulse,
                2 * pulse,
                1
            );

            // ROTACIÓN DE MARCOS
            data.photoGroup.children[2].rotation.z += 0.003;
            data.photoGroup.children[3].rotation.z -= 0.002;
        });

        bgStars.rotation.y += 0.00005;

        renderer.render(scene, camera);
    }

    animate();
}
