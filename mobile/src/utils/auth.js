import { setToken as setApiToken } from '../api/api';
import { setItem, removeItem, getItem } from './storage';

export async function saveToken(token) {
  await setItem('userToken', token);
  await setApiToken(token);
}

export async function saveUser(user) {
  await setItem('currentUser', JSON.stringify(user));
}

export async function getUser() {
  const userStr = await getItem('currentUser');
  return userStr ? JSON.parse(userStr) : null;
}

export async function clearToken() {
  await removeItem('userToken');
  await removeItem('currentUser');
  await setApiToken(null);
}

export async function getToken() {
  return await getItem('userToken');
}
