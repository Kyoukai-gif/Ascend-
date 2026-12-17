import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AuthGuard } from './components/AuthGuard';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';
import { ModulePage } from './pages/ModulePage';
import { CoursesPage } from './pages/CoursesPage';
import { CreateCoursePage } from './pages/CreateCoursePage';
import { CourseDetailPage, ChapterViewPage } from './pages/CourseDetailPage';
import { ExercisePlayerPage } from './pages/ExercisePlayerPage';
import { ExercicesPage } from './pages/ExercicesPage';
import { ApprendrePage } from './pages/ApprendrePage';
import { ParcoursPage } from './pages/ParcoursPage';
import { MAIN_NAV, FOOTER_NAV } from './components/layout/navItems';

export default function App() {
  const moduleRoutes = MAIN_NAV.filter((item) => !['/', '/profil', '/cours', '/apprendre', '/exercices', '/parcours'].includes(item.path));
  const secondaryRoutes = FOOTER_NAV.filter((item) => item.path !== '/parametres');

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AuthGuard><AppLayout /></AuthGuard>}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="/parametres" element={<SettingsPage />} />
          <Route path="/aide" element={<HelpPage />} />
          <Route path="/cours" element={<CoursesPage />} />
          <Route path="/cours/nouveau" element={<CreateCoursePage />} />
          <Route path="/cours/:id" element={<CourseDetailPage />} />
          <Route path="/cours/:id/chapitre/:chapterId" element={<ChapterViewPage />} />
          <Route path="/cours/:id/chapitre/:chapterId/exercices" element={<ExercisePlayerPage />} />
          <Route path="/apprendre" element={<ApprendrePage />} />
          <Route path="/exercices" element={<ExercicesPage />} />
          <Route path="/parcours" element={<ParcoursPage />} />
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
          {secondaryRoutes.map(({ path, label, phase, icon }) => (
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
