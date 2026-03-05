from django.urls import path
from . import views

urlpatterns = [
    # Public endpoints (no authentication required for viewing)
    path('certificates/', views.CertificateListView.as_view(), name='certificate-list'),
    path('projects/', views.ProjectListView.as_view(), name='project-list'),
    path('badges/', views.BadgeListView.as_view(), name='badge-list'),
    path('photos/', views.PhotoListView.as_view(), name='photo-list'),
    
    # Admin authentication endpoint
    path('admin/login/', views.admin_login, name='admin-login'),
    
    # Admin management endpoints (authentication required)
    path('admin/certificates/', views.CertificateCreateView.as_view(), name='certificate-create'),
    path('admin/certificates/<int:pk>/', views.CertificateDeleteView.as_view(), name='certificate-delete'),
    path('admin/certificates/by-image/<str:filename>/', views.CertificateDeleteByImageView.as_view(), name='certificate-delete-by-image'),
    path('admin/certificates/reorder/', views.CertificatesReorderView.as_view(), name='certificates-reorder'),
    path('admin/certificates/update-by-image/<str:filename>/', views.CertificateUpdateByImageView.as_view(), name='certificate-update-by-image'),
    path('admin/certificates/delete-by-meta/', views.CertificateDeleteByMetadataView.as_view(), name='certificate-delete-by-meta'),
    path('admin/certificates/update-by-meta/', views.CertificateUpdateByMetadataView.as_view(), name='certificate-update-by-meta'),
    path('admin/projects/', views.ProjectCreateView.as_view(), name='project-create'),
    path('admin/projects/<int:pk>/', views.ProjectDeleteView.as_view(), name='project-delete'),
    path('admin/projects/by-video/<str:filename>/', views.ProjectDeleteByVideoView.as_view(), name='project-delete-by-video'),
    path('admin/projects/reorder/', views.ProjectsReorderView.as_view(), name='projects-reorder'),
    path('admin/projects/update-by-video/<str:filename>/', views.ProjectUpdateByVideoView.as_view(), name='project-update-by-video'),
    path('admin/projects/delete-by-meta/', views.ProjectDeleteByMetadataView.as_view(), name='project-delete-by-meta'),
    path('admin/projects/update-by-meta/', views.ProjectUpdateByMetadataView.as_view(), name='project-update-by-meta'),
    path('admin/badges/', views.BadgeCreateView.as_view(), name='badge-create'),
    path('admin/badges/<int:pk>/', views.BadgeDeleteView.as_view(), name='badge-delete'),
    path('admin/badges/by-image/<str:filename>/', views.BadgeDeleteByImageView.as_view(), name='badge-delete-by-image'),
    path('admin/badges/reorder/', views.BadgesReorderView.as_view(), name='badges-reorder'),
    path('admin/badges/update-by-image/<str:filename>/', views.BadgeUpdateByImageView.as_view(), name='badge-update-by-image'),
    path('admin/badges/delete-by-meta/', views.BadgeDeleteByMetadataView.as_view(), name='badge-delete-by-meta'),
    path('admin/badges/update-by-meta/', views.BadgeUpdateByMetadataView.as_view(), name='badge-update-by-meta'),
    path('admin/badges/cleanup-empty/', views.BadgesCleanupEmptyView.as_view(), name='badges-cleanup-empty'),
    path('admin/photos/', views.PhotoCreateView.as_view(), name='photo-create'),
    path('admin/photos/<int:pk>/', views.PhotoDeleteView.as_view(), name='photo-delete'),
    path('admin/photos/by-image/<str:filename>/', views.PhotoDeleteByImageView.as_view(), name='photo-delete-by-image'),
    path('admin/photos/reorder/', views.PhotosReorderView.as_view(), name='photos-reorder'),
]
