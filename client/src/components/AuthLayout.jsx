
import "../styles/AuthLayout.css";

function AuthLayout({ title, subtitle, children, footer }) {
    return (
        <main className="auth-page">
            <section className="auth-brand-panel">
                <div className="auth-brand">
                    <span className="auth-brand-icon">T</span>
                    <span>TeamUp</span>
                </div>

                <div className="auth-brand-content">
                    <span className="auth-eyebrow">BUILD TOGETHER</span>
                    <h1>Great projects start with the right team.</h1>
                    <p>
                        Connect with talented students, share your ideas
                        and turn your project vision into reality.
                    </p>

                    <div className="auth-feature-list">
                        <div>
                            <span>✓</span>
                            <p>Discover projects that match your skills</p>
                        </div>
                        <div>
                            <span>✓</span>
                            <p>Find teammates and build stronger teams</p>
                        </div>
                        <div>
                            <span>✓</span>
                            <p>Collaborate and track your progress</p>
                        </div>
                    </div>
                </div>

                <span className="auth-brand-footer">
                    A better way to build together.
                </span>
            </section>

            <section className="auth-form-panel">
                <div className="auth-form-container">
                    <div className="auth-mobile-brand">
                        <span className="auth-brand-icon">T</span>
                        <strong>TeamUp</strong>
                    </div>

                    <div className="auth-heading">
                        <h2>{title}</h2>
                        <p>{subtitle}</p>
                    </div>

                    {children}

                    <div className="auth-footer">
                        {footer}
                    </div>
                </div>
            </section>
        </main>
    );
}

export default AuthLayout;
