(() => {
    'use strict';

    // =========================================
    // MENU MOBILE
    // =========================================

    const bouton = document.querySelector('.menu-btn');
    const menu = document.getElementById('menu');

    if (bouton && menu && !bouton.dataset.initialise) {
        bouton.dataset.initialise = 'true';

        bouton.addEventListener('click', () => {
            const ouvert = menu.classList.toggle('ouvert');

            bouton.setAttribute('aria-expanded', String(ouvert));
        });

        menu.querySelectorAll('a').forEach((lien) => {
            lien.addEventListener('click', () => {
                menu.classList.remove('ouvert');
                bouton.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // =========================================
    // EFFET DE PROFONDEUR
    // =========================================

    const forme = document.querySelector('.forme');

    const calme = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    const tactile = window.matchMedia(
        '(pointer: coarse)'
    ).matches;

    if (forme && !calme && !tactile) {
        window.addEventListener('pointermove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * -28;
            const y = (e.clientY / window.innerHeight - 0.5) * -28;

            forme.style.setProperty('--px', x + 'px');
            forme.style.setProperty('--py', y + 'px');
        });
    }

    // =========================================
    // FORMULAIRE DE CONTACT - EMAILJS
    // =========================================

    const formulaire = document.querySelector('.contact-form');

    if (formulaire && !formulaire.dataset.initialise) {

        formulaire.dataset.initialise = 'true';

        formulaire.addEventListener('submit', async (e) => {

            e.preventDefault();

            const boutonEnvoi = formulaire.querySelector(
                '[type="submit"]'
            );
            const statut = document.getElementById('contact-status');

            if (!boutonEnvoi || !window.emailjs) {
                if (statut) {
                    statut.textContent = "Le service d'envoi est indisponible. Réessayez plus tard.";
                }
                return;
            }

            const texteOriginal = boutonEnvoi.innerHTML;

            boutonEnvoi.disabled = true;
            boutonEnvoi.textContent = 'Envoi en cours...';
            if (statut) statut.textContent = 'Envoi de votre demande en cours...';

            try {

                // Récupération des informations
                const donnees = {
                    name: formulaire.elements.name.value.trim(),
                    email: formulaire.elements.email.value.trim(),
                    title: formulaire.elements.title.value,
                    message: formulaire.elements.message.value.trim()
                };

                // =================================
                // 1. NOTIFICATION À BADZER VISION
                // =================================

                await emailjs.sendForm(
                    'service_vx7ckrx',
                    'template_1hgdsaq',
                    formulaire
                );

                console.log('Notification BADZER VISION envoyée.');

                // =================================
                // 2. CONFIRMATION AU CLIENT
                // =================================

                let confirmationEnvoyee = true;
                try {
                    await emailjs.send(
                        'service_vx7ckrx',
                        'template_y09j5gn',
                        donnees
                    );
                    console.log('Confirmation client envoyée.');
                } catch (erreurConfirmation) {
                    confirmationEnvoyee = false;
                    console.error('La demande a été envoyée, mais la confirmation client a échoué :', erreurConfirmation);
                }

                if (statut) {
                    statut.textContent = confirmationEnvoyee
                        ? 'Merci ! Votre demande a bien été envoyée. Un e-mail de confirmation vous a été adressé.'
                        : 'Votre demande a bien été envoyée, mais l’e-mail de confirmation n’a pas pu être envoyé.';
                }
                formulaire.reset();

            } catch (erreur) {

                console.error('ERREUR EMAILJS :', erreur);
                console.error('STATUS :', erreur.status);
                console.error('MESSAGE :', erreur.text);

                if (statut) {
                    statut.textContent = "Une erreur est survenue lors de l'envoi. Veuillez réessayer.";
                }

            } finally {

                boutonEnvoi.disabled = false;
                boutonEnvoi.innerHTML = texteOriginal;

            }

        });
    }

})();
