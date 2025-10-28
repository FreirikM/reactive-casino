import PageHeader from "@/components/common/PageHeader.tsx"
import AccountData from "@/components/accountsettings/AccountData.tsx"
import ProtectedRoute from "@/utils/ProtectedRoute.tsx"
import "@/style/pages/AccountSettings.css"

export default function AccountSettings() {
    return (
        /* Protected Route - takistab autentimata kasutajatel lehele pääseda */
        <ProtectedRoute>
            <div className="account-settings">
                {/* Tausta pilt */}
                <div
                    className="account-settings__background"
                    style={{
                        backgroundImage: "url(/images/Dashboard.png)",
                    }}
                />

                {/* Sisu */}
                <div className="account-settings__content">
                    <PageHeader />

                    <div className="account-settings__container">
                        <h2 className="account-settings__title">
                            Konto seaded
                        </h2>

                        <div className="account-settings__main">
                            <AccountData />
                        </div>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    )
}