from rest_framework import serializers
from .models import Certificate, Project, Badge, Photo


class CertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certificate
        fields = ['id', 'title', 'description', 'image', 'created_at', 'updated_at']


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ['id', 'title', 'overview', 'tech_stack', 'video', 'created_at', 'updated_at']


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ['id', 'title', 'image', 'created_at', 'updated_at']

    def validate_title(self, value: str):
        if value is None:
            raise serializers.ValidationError('Title is required')
        trimmed = str(value).strip()
        if trimmed == '':
            raise serializers.ValidationError('Title cannot be empty')
        return trimmed


class PhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Photo
        fields = ['id', 'image', 'created_at', 'updated_at']
