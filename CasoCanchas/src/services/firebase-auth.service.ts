import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { FIREBASE_CONFIG } from '../constants/config';

class FirebaseAuthService {
  constructor() {
    // Configurar Google Sign-In
    GoogleSignin.configure({
      webClientId: FIREBASE_CONFIG.webClientId,
      offlineAccess: true,
    });
  }

  /**
   * Iniciar sesión con Google
   */
  async signInWithGoogle() {
    try {
      // 1. Verificar servicios de Google Play
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      // 2. Obtener usuario y tokens de Google
      const userInfo = await GoogleSignin.signIn();

      if (!userInfo.data?.idToken) {
        throw new Error('No se pudo obtener el token de Google');
      }

      // 3. Crear credencial de Firebase con el token
      const googleCredential = auth.GoogleAuthProvider.credential(userInfo.data.idToken);

      // 4. Iniciar sesión en Firebase con la credencial
      const userCredential = await auth().signInWithCredential(googleCredential);

      return userCredential.user;
    } catch (error: any) {
      console.error('Error en Google Sign-In:', error);
      
      // Manejo de errores específicos
      if (error.code === 'auth/account-exists-with-different-credential') {
        throw new Error('Ya existe una cuenta con este correo usando otro método');
      }
      
      if (error.code === 'sign_in_cancelled' || error.code === '7') {
        throw new Error('CANCELLED');
      }
      
      throw error;
    }
  }

  /**
   * Cerrar sesión
   */
  async signOut() {
    try {
      // Cerrar sesión de Google (si está disponible)
      try {
        await GoogleSignin.revokeAccess();
        await GoogleSignin.signOut();
      } catch (error) {
        // Ignorar errores si no hay sesión activa
      }
      
      // Cerrar sesión de Firebase
      await auth().signOut();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      throw error;
    }
  }

  /**
   * Obtener usuario actual
   */
  getCurrentUser() {
    return auth().currentUser;
  }

  /**
   * Listener de cambios de autenticación
   */
  onAuthStateChanged(callback: (user: any) => void) {
    return auth().onAuthStateChanged(callback);
  }

  /**
   * Verificar si hay usuario autenticado
   */
  isAuthenticated() {
    return auth().currentUser !== null;
  }
}

export const firebaseAuthService = new FirebaseAuthService();
