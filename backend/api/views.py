from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from django.http import Http404
from django.utils import timezone
from datetime import timedelta
import logging
from .models import Certificate, Project, Badge, Photo
from .serializers import CertificateSerializer, ProjectSerializer, BadgeSerializer, PhotoSerializer


# Public views (no authentication required for viewing)
class CertificateListView(generics.ListAPIView):
    queryset = Certificate.objects.all()
    serializer_class = CertificateSerializer
    permission_classes = [AllowAny]


class ProjectListView(generics.ListAPIView):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [AllowAny]


class BadgeListView(generics.ListAPIView):
    queryset = Badge.objects.all()
    serializer_class = BadgeSerializer
    permission_classes = [AllowAny]

class PhotoListView(generics.ListAPIView):
    queryset = Photo.objects.all()
    serializer_class = PhotoSerializer
    permission_classes = [AllowAny]


# Admin views (authentication required)
class CertificateCreateView(generics.CreateAPIView):
    queryset = Certificate.objects.all()
    serializer_class = CertificateSerializer
    permission_classes = [IsAuthenticated]


class CertificateDeleteView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Certificate.objects.all()
    serializer_class = CertificateSerializer
    permission_classes = [IsAuthenticated]


class ProjectCreateView(generics.CreateAPIView):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]


class ProjectDeleteView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]


class BadgeCreateView(generics.CreateAPIView):
    queryset = Badge.objects.all()
    serializer_class = BadgeSerializer
    permission_classes = [IsAuthenticated]


class BadgeDeleteView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Badge.objects.all()
    serializer_class = BadgeSerializer
    permission_classes = [IsAuthenticated]

class PhotoCreateView(generics.CreateAPIView):
    queryset = Photo.objects.all()
    serializer_class = PhotoSerializer
    permission_classes = [IsAuthenticated]

class PhotoDeleteView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Photo.objects.all()
    serializer_class = PhotoSerializer
    permission_classes = [IsAuthenticated]


class CertificateDeleteByImageView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, filename: str):
        # Match by image file name (endswith to handle paths)
        qs = Certificate.objects.filter(image__endswith=filename)
        deleted_count, _ = qs.delete()
        if deleted_count == 0:
            raise Http404
        return Response(status=status.HTTP_204_NO_CONTENT)

class PhotoDeleteByImageView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, filename: str):
        qs = Photo.objects.filter(image__endswith=filename)
        deleted_count, _ = qs.delete()
        if deleted_count == 0:
            raise Http404
        return Response(status=status.HTTP_204_NO_CONTENT)


class BadgesCleanupEmptyView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        to_delete_ids = []
        for b in Badge.objects.all():
            t = getattr(b, 'title', None)
            if t is None or str(t).strip() == '':
                to_delete_ids.append(b.id)
        if to_delete_ids:
            Badge.objects.filter(id__in=to_delete_ids).delete()
        return Response({'deleted': len(to_delete_ids)}, status=status.HTTP_200_OK)


class BadgeDeleteByMetadataView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        title = request.data.get('title')
        if not title:
            return Response({'detail': 'title required'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Badge.objects.filter(title=title)
        deleted_count, _ = qs.delete()
        if deleted_count == 0:
            raise Http404
        return Response(status=status.HTTP_204_NO_CONTENT)


class BadgeDeleteByImageView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, filename: str):
        qs = Badge.objects.filter(image__endswith=filename)
        deleted_count, _ = qs.delete()
        if deleted_count == 0:
            raise Http404
        return Response(status=status.HTTP_204_NO_CONTENT)


class CertificatesReorderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        items = request.data if isinstance(request.data, list) else request.data.get('items')
        if not isinstance(items, list) or not items:
            return Response({'detail': 'items must be a non-empty list'}, status=status.HTTP_400_BAD_REQUEST)
        now = timezone.now()
        # First item should become the most recent
        # We ensure strictly increasing timestamps to satisfy ordering by -created_at
        for idx, item in enumerate(items):
            created = now + timedelta(seconds=len(items) - idx)
            qs = None
            pk = item.get('id') if isinstance(item, dict) else None
            if pk:
                qs = Certificate.objects.filter(pk=pk)
            if (qs is None or not qs.exists()) and isinstance(item, dict):
                fname = item.get('image_filename')
                if fname:
                    qs = Certificate.objects.filter(image__endswith=fname)
            if (qs is None or not qs.exists()) and isinstance(item, dict):
                title = item.get('title'); desc = item.get('description')
                if title and desc:
                    qs = Certificate.objects.filter(title=title, description=desc)
            if qs is None or not qs.exists():
                continue
            qs.update(created_at=created)
        return Response(status=status.HTTP_200_OK)

class PhotosReorderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        items = request.data if isinstance(request.data, list) else request.data.get('items')
        if not isinstance(items, list) or not items:
            return Response({'detail': 'items must be a non-empty list'}, status=status.HTTP_400_BAD_REQUEST)
        now = timezone.now()
        for idx, item in enumerate(items):
            created = now + timedelta(seconds=len(items) - idx)
            qs = None
            pk = item.get('id') if isinstance(item, dict) else None
            if pk:
                qs = Photo.objects.filter(pk=pk)
            if (qs is None or not qs.exists()) and isinstance(item, dict):
                fname = item.get('image_filename')
                if fname:
                    qs = Photo.objects.filter(image__endswith=fname)
            if qs is None or not qs.exists():
                continue
            qs.update(created_at=created)
        return Response(status=status.HTTP_200_OK)


class BadgesReorderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        items = request.data if isinstance(request.data, list) else request.data.get('items')
        if not isinstance(items, list) or not items:
            return Response({'detail': 'items must be a non-empty list'}, status=status.HTTP_400_BAD_REQUEST)
        now = timezone.now()
        for idx, item in enumerate(items):
            created = now + timedelta(seconds=len(items) - idx)
            qs = None
            pk = item.get('id') if isinstance(item, dict) else None
            if pk:
                qs = Badge.objects.filter(pk=pk)
            if (qs is None or not qs.exists()) and isinstance(item, dict):
                fname = item.get('image_filename')
                if fname:
                    qs = Badge.objects.filter(image__endswith=fname)
            if (qs is None or not qs.exists()) and isinstance(item, dict):
                title = item.get('title')
                if title:
                    qs = Badge.objects.filter(title=title)
            if qs is None or not qs.exists():
                continue
            qs.update(created_at=created)
        return Response(status=status.HTTP_200_OK)


class ProjectsReorderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        items = request.data if isinstance(request.data, list) else request.data.get('items')
        if not isinstance(items, list) or not items:
            return Response({'detail': 'items must be a non-empty list'}, status=status.HTTP_400_BAD_REQUEST)
        now = timezone.now()
        for idx, item in enumerate(items):
            created = now + timedelta(seconds=len(items) - idx)
            qs = None
            pk = item.get('id') if isinstance(item, dict) else None
            if pk:
                qs = Project.objects.filter(pk=pk)
            if (qs is None or not qs.exists()) and isinstance(item, dict):
                fname = item.get('video_filename')
                if fname:
                    qs = Project.objects.filter(video__endswith=fname)
            if (qs is None or not qs.exists()) and isinstance(item, dict):
                title = item.get('title'); overview = item.get('overview')
                if title and overview:
                    qs = Project.objects.filter(title=title, overview=overview)
            if qs is None or not qs.exists():
                continue
            qs.update(created_at=created)
        return Response(status=status.HTTP_200_OK)


# UPDATE FALLBACKS (PATCH)
class CertificateUpdateByImageView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, filename: str):
        allowed = {'title', 'description'}
        payload = {k: v for k, v in request.data.items() if k in allowed}
        if not payload:
            return Response({'detail': 'No updatable fields provided'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Certificate.objects.filter(image__endswith=filename)
        updated = qs.update(**payload)
        if updated == 0:
            raise Http404
        return Response(status=status.HTTP_200_OK)


class ProjectUpdateByVideoView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, filename: str):
        allowed = {'title', 'overview', 'tech_stack'}
        payload = {k: v for k, v in request.data.items() if k in allowed}
        if not payload:
            return Response({'detail': 'No updatable fields provided'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Project.objects.filter(video__endswith=filename)
        updated = qs.update(**payload)
        if updated == 0:
            raise Http404
        return Response(status=status.HTTP_200_OK)


class BadgeUpdateByImageView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, filename: str):
        allowed = {'title'}
        payload = {k: v for k, v in request.data.items() if k in allowed}
        if not payload:
            return Response({'detail': 'No updatable fields provided'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Badge.objects.filter(image__endswith=filename)
        updated = qs.update(**payload)
        if updated == 0:
            raise Http404
        return Response(status=status.HTTP_200_OK)


class CertificateUpdateByMetadataView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        title = request.data.get('match_title')
        description = request.data.get('match_description')
        if not title or not description:
            return Response({'detail': 'match_title and match_description required'}, status=status.HTTP_400_BAD_REQUEST)
        allowed = {'title', 'description'}
        payload = {k: v for k, v in request.data.items() if k in allowed}
        if not payload:
            return Response({'detail': 'No updatable fields provided'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Certificate.objects.filter(title=title, description=description)
        updated = qs.update(**payload)
        if updated == 0:
            raise Http404
        return Response(status=status.HTTP_200_OK)


class ProjectUpdateByMetadataView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        title = request.data.get('match_title')
        overview = request.data.get('match_overview')
        if not title or not overview:
            return Response({'detail': 'match_title and match_overview required'}, status=status.HTTP_400_BAD_REQUEST)
        allowed = {'title', 'overview', 'tech_stack'}
        payload = {k: v for k, v in request.data.items() if k in allowed}
        if not payload:
            return Response({'detail': 'No updatable fields provided'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Project.objects.filter(title=title, overview=overview)
        updated = qs.update(**payload)
        if updated == 0:
            raise Http404
        return Response(status=status.HTTP_200_OK)


class BadgeUpdateByMetadataView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        title = request.data.get('match_title')
        if not title:
            return Response({'detail': 'match_title required'}, status=status.HTTP_400_BAD_REQUEST)
        allowed = {'title'}
        payload = {k: v for k, v in request.data.items() if k in allowed}
        if not payload:
            return Response({'detail': 'No updatable fields provided'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Badge.objects.filter(title=title)
        updated = qs.update(**payload)
        if updated == 0:
            raise Http404
        return Response(status=status.HTTP_200_OK)


class ProjectDeleteByVideoView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, filename: str):
        # Match by video file name (endswith to handle paths)
        qs = Project.objects.filter(video__endswith=filename)
        deleted_count, _ = qs.delete()
        if deleted_count == 0:
            raise Http404
        return Response(status=status.HTTP_204_NO_CONTENT)


class CertificateDeleteByMetadataView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        title = request.data.get('title')
        description = request.data.get('description')
        if not title or not description:
            return Response({'detail': 'title and description required'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Certificate.objects.filter(title=title, description=description)
        deleted_count, _ = qs.delete()
        if deleted_count == 0:
            raise Http404
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProjectDeleteByMetadataView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        title = request.data.get('title')
        overview = request.data.get('overview')
        if not title or not overview:
            return Response({'detail': 'title and overview required'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Project.objects.filter(title=title, overview=overview)
        deleted_count, _ = qs.delete()
        if deleted_count == 0:
            raise Http404
        return Response(status=status.HTTP_204_NO_CONTENT)


# Admin authentication view
@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def admin_login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    # Normalize common input issue: accidental leading/trailing spaces in username
    if isinstance(username, str):
        username = username.strip()
    
    if not username or not password:
        return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Try to authenticate; if that fails, fallback to manual check to avoid edge cases
    logger = logging.getLogger(__name__)
    logger.info("admin_login attempt for username='%s'", username)
    user = authenticate(username=username, password=password)
    if not user:
        User = get_user_model()
        candidate = User.objects.filter(username__iexact=username).first()
        logger.info("admin_login candidate found (case-insensitive): %s", bool(candidate))
        if candidate and candidate.check_password(password):
            user = candidate
            logger.info("admin_login password matched for candidate. is_superuser=%s is_active=%s", user.is_superuser, user.is_active)
        else:
            logger.info("admin_login password did not match or no candidate user")

    if user and user.is_superuser:
        refresh = RefreshToken.for_user(user)
        logger.info("admin_login success for '%s'", user.username)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh)
        })
    else:
        logger.info("admin_login failed for '%s'", username)
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
