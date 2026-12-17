import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { ModulePage } from './pages/ModulePage';
import { MAIN_NAV } from './components/layout/navItems';

export default function App() {
  const moduleRoutes = MAIN_NAV.filter((item) => item.path !== '/');

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          {moduleRoutes.map(({ path, label, phase, icon }) => (
            <Route
              key={path}
              path={path}
              element={
                <ModulePage
                  title={label}
                  description={`Le module « ${label} » sera construit lors de la phase ${phase} du plan de développement.`}
                  phase={phase}
                  icon={icon}
                />
              }
            />
          ))}
          <Route
            path="/parametres"
            element={
              <ModulePage
                title="Paramètres"
                description="Préférences, thème, objectif quotidien et notifications."
                phase={2}
                icon={MAIN_NAV[0].icon}
              />
            }
          />
          <Route
            path="/aide"
            element={
              <ModulePage
                title="Centre d'aide"
                description="Guides d'utilisation et réponses aux questions fréquentes."
                phase={2}
                icon={MAIN_NAV[0].icon}
              />
            }
          />
          <Route
            path="*"
            element={
              <ModulePage
                title="Page introuvable"
                description="Cette adresse ne correspond à aucune page de l'application."
                phase={1}
                icon={MAIN_NAV[0].icon}
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
