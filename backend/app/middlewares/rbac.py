from typing import List
from fastapi import Depends, HTTPException, status
from app.modules.auth.models import User
from app.modules.auth.services import get_current_user

# ==========================================================
# 1. VALIDADOR DE ROLES (Jerarquía: Admin, Supervisor...)
# ==========================================================
class RoleChecker:
    """
    Permite el acceso solo si el usuario tiene uno de los ROLES especificados.
    Uso: Depends(RoleChecker(["Admin", "Supervisor"]))
    """
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, user: User = Depends(get_current_user)):
        # 1. Validar que tenga rol
        if not user.role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="El usuario no tiene un rol asignado."
            )

        # 2. Si es Admin, generalmente tiene pase libre (Opcional)
        if user.role.name == "Admin":
            return user

        # 3. Validar si su rol está en la lista permitida
        if user.role.name not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Acceso denegado. Se requiere ser: {', '.join(self.allowed_roles)}"
            )
        return user


# ==========================================================
# 2. VALIDADOR DE PERMISOS / SWITCHES (Módulos: Ventas, RRHH...)
# ==========================================================
class PermissionChecker:
    """
    Permite el acceso si el usuario tiene el SWITCH específico encendido (True).
    Uso: Depends(PermissionChecker("perm_sales"))
    """
    def __init__(self, required_perm: str):
        self.required_perm = required_perm

    def __call__(self, user: User = Depends(get_current_user)):
        # 1. Si es Admin o Superuser, pase libre
        if user.role.name == "Admin" or getattr(user, "is_superuser", False):
            return user

        # 2. Verificar dinámicamente si el switch (ej: user.perm_sales) es True
        # getattr(objeto, "nombre_atributo", valor_por_defecto)
        has_permission = getattr(user, self.required_perm, False)

        if not has_permission:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"No tienes permisos habilitados para acceder al módulo: {self.required_perm}"
            )
        
        return user