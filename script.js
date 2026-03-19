document.querySelectorAll(".nav-links li").forEach((item) =>
  item.addEventListener("click", () => {
    if (window.innerWidth < 992) {
      document.querySelector("#menu-toggle").checked = false;
    }
  }),
);
const nav=document.querySelector('nav');
window.addEventListener("scroll",()=>{
  if (window.scrollY > 50){
    nav.classList.add('scrolled')
  }
  else{
    nav.classList.remove('scrolled')
  }
})
window.addEventListener('load', async function () {
    await Clerk.load();

    const navActions = document.querySelectorAll('.nav-actions');

    const updateNavbar = () => {
        navActions.forEach(container => {
            const logBtn = container.querySelector('.btn-log');
            const signOutBox = container.querySelector('.sign-out-container');
            const iconContainer = logBtn.querySelector('.btn-content');
            const span = logBtn.querySelector('span');

            if (Clerk.user) {
                // --- LOGGED IN STATE ---
                if (span) span.textContent = Clerk.user.firstName || "Account";
                
                // Show Profile Pic
                if (iconContainer && Clerk.user.imageUrl) {
                    iconContainer.querySelector('svg')?.remove(); // Remove old SVG if it exists
                    if (!iconContainer.querySelector('img')) {
                        const img = document.createElement('img');
                        img.src = Clerk.user.imageUrl;
                        img.style = "width:24px; height:24px; border-radius:50%;";
                        iconContainer.prepend(img);
                    }
                }

                // Bring back the Sign Out button
                if (signOutBox) {
                    signOutBox.innerHTML = `<button class="btn-signout">Sign Out</button>`;
                    signOutBox.querySelector('.btn-signout').onclick = async () => {
                        await Clerk.signOut();
                        // Redirect or let the listener handle the reset
                        window.location.reload(); 
                    };
                }
            } else {
                // --- LOGGED OUT STATE (The Reset) ---
                if (span) span.textContent = "Log In";
                if (signOutBox) signOutBox.innerHTML = ''; // Remove Sign Out button
                
                // Put SVG back if it's missing
                if (iconContainer) {
                    iconContainer.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                          <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        <span>Log In</span>
                    `;
                }
            }
        });
    };

    // Run on load
    updateNavbar();

    // Listen for clicks on the main button
    document.querySelectorAll('.btn-log').forEach(btn => {
        btn.onclick = () => Clerk.user ? Clerk.openUserProfile() : Clerk.openSignIn();
    });

    // Re-run if login state changes
    Clerk.addListener(({ user }) => {
        updateNavbar();
    });
});