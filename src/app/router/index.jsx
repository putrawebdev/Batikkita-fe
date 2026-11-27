import { createBrowserRouter } from 'react-router-dom'
import { lazy } from 'react'
import PublicLayout from '../../layouts/PublicLayout'
import AuthLayout from '../../layouts/AuthLayout'
import ProtectedRoute from '../../components/common/ProtectedRoute'
import HomePage from '../../pages/public/HomePage'
import MotifListPage from '../../pages/public/MotifListPage'
import MotifDetailPage from '../../pages/public/MotifDetailPage'
import NotFoundPage from '../../pages/public/NotFoundPage'
import StudioLayout from '../../layouts/StudioLayout'
import StudioTemplatesPage from '../../pages/studio/StudioTemplatesPage'
import ColoringWorkspacePage from '../../pages/studio/ColoringWorkspacePage'
import QuizCatalogPage from '../../pages/quiz/QuizCatalogPage'
import QuizPlayPage from '../../pages/quiz/QuizPlayPage'
import QuizResultPage from '../../pages/quiz/QuizResultPage'
import AcademyPage from '../../pages/academy/AcademyPage'
import MaterialDetailPage from '../../pages/academy/MaterialDetailPage'
import TutorialListPage from '../../pages/tutorial/TutorialListPage'
import TutorialDetailPage from '../../pages/tutorial/TutorialDetailPage'
import GalleryPage from '../../pages/gallery/GalleryPage'
import ArtworkDetailPage from '../../pages/gallery/ArtworkDetailPage'
import AboutPage from '../../pages/public/AboutPage'
import LoginPage from '../../pages/auth/LoginPage'
import RegisterPage from '../../pages/auth/RegisterPage'
import ProfilePage from '../../pages/profile/ProfilePage'
import MyArtworkPage from '../../pages/profile/MyArtworkPage'
import QuizHistoryPage from '../../pages/profile/QuizHistoryPage'
import LearningProgressPage from '../../pages/profile/LearningProgressPage'

const AdminLayout = lazy(() => import('../../layouts/AdminLayout'))
const AdminDashboardPage = lazy(() => import('../../pages/admin/AdminDashboardPage'))
const AdminResourcePage = lazy(() => import('../../pages/admin/AdminResourcePage'))
const AdminUsersPage = lazy(() => import('../../pages/admin/AdminUsersPage'))
const AdminGalleryPage = lazy(() => import('../../pages/admin/AdminGalleryPage'))
const AdminSettingsPage = lazy(() => import('../../pages/admin/AdminSettingsPage'))

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/batik', element: <MotifListPage /> },
      { path: '/batik/:slug', element: <MotifDetailPage /> },

      { path: '/academy', element: <AcademyPage /> },
      { path: '/academy/:slug', element: <MaterialDetailPage /> },
      { path: '/tutorial', element: <TutorialListPage /> },
      { path: '/tutorial/:slug', element: <TutorialDetailPage /> },
      { path: '/coloring-studio', element: <StudioTemplatesPage /> },
      { path: '/gallery', element: <GalleryPage /> },
      { path: '/gallery/:id', element: <ArtworkDetailPage /> },
      { path: '/quiz', element: <QuizCatalogPage /> },
      { path: '/quiz/:slug/play', element: <QuizPlayPage /> },
      { path: '/quiz/result/:attemptId', element: <QuizResultPage /> },
      { path: '/about', element: <AboutPage /> },

      {
        element: <ProtectedRoute />,
        children: [
          { path: '/profile', element: <ProfilePage /> },
          { path: '/my-artwork', element: <MyArtworkPage /> },
          { path: '/quiz-history', element: <QuizHistoryPage /> },
          { path: '/learning-progress', element: <LearningProgressPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin',
    element: <ProtectedRoute admin />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'motifs', element: <AdminResourcePage type="motifs" /> },
          { path: 'academy', element: <AdminResourcePage type="materials" /> },
          { path: 'tutorials', element: <AdminResourcePage type="tutorials" /> },
          { path: 'quizzes', element: <AdminResourcePage type="quizzes" /> },
          { path: 'templates', element: <AdminResourcePage type="templates" /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'gallery', element: <AdminGalleryPage /> },
          { path: 'settings', element: <AdminSettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
  {
    element: <StudioLayout />,
    children: [{ path: '/coloring-studio/:templateId', element: <ColoringWorkspacePage /> }],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
])
