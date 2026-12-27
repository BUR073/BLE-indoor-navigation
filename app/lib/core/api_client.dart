import 'package:dio/dio.dart';
import 'app_config.dart';

class ApiClient {
  ApiClient()
      : dio = Dio(
    BaseOptions(
      baseUrl: AppConfig.apiBaseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 15),
      headers: {'Accept': 'application/json'},
    ),
  );

  final Dio dio;

  Future<bool> checkHealth() async {
    final response = await dio.get>('/health');
    return response.statusCode == 200 && response.data?['status'] == 'ok';
  }
}