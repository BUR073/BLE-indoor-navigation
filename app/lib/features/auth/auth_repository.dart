import 'dart:async';
import 'dart:core';

import 'package:dio/dio.dart';

import '../../core/app_config.dart';
import '../../core/auth_interceptor.dart';
import 'token_storage.dart';

class AuthRepository {
  AuthRepository({
    TokenStorage? tokenStorage,
    Future<void> Function()? onSessionExpired,
  }) : _tokenStorage = tokenStorage ?? TokenStorage() {
    dio = Dio(
      BaseOptions(
        baseUrl: AppConfig.apiBaseUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 15),
        headers: {'Accept': 'application/json'},
      ),
    );
    dio.interceptors.add(
      AuthInterceptor(
        dio: dio,
        tokenStorage: _tokenStorage,
        onSessionExpired: onSessionExpired ?? () async {},
      ),
    );
  }

  late final Dio dio;
  final TokenStorage _tokenStorage;

  Future<void> register({required String email, required String password}) async {
    final res = await dio.post(
      '/auth/register',
      data: {'email': email, 'password': password},
    );
    await _saveResponseTokens(res.data);
  }

  Future<void> login({required String email, required String password}) async {
    final res = await dio.post(
      '/auth/login',
      data: {'email': email, 'password': password},
    );
    await _saveResponseTokens(res.data);
  }

  Future me() async {
    final res = await dio.get('/users/me');
    final raw = res.data;
    if (raw is Map) {
      return Map<String, dynamic>.from(raw);
    }
    return <String, dynamic>{};
  }

  Future<void> logout() async {
    final refreshToken = await _tokenStorage.readRefreshToken();
    if (refreshToken != null && refreshToken.isNotEmpty) {
      try {
        await dio.post<void>(
          '/auth/logout',
          data: {'refresh_token': refreshToken},
        );
      } catch (_) {}
    }
    await _tokenStorage.clearTokens();
  }

  Future<void> _saveResponseTokens(dynamic data) async {
    if (data is! Map) {
      throw StateError('Unexpected auth response format');
    }
    final access = data['access_token'] as String?;
    final refresh = data['refresh_token'] as String?;
    if (access == null || refresh == null) {
      throw StateError('Missing tokens in auth response');
    }
    await _tokenStorage.saveTokens(accessToken: access, refreshToken: refresh);
  }
}
