from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.services import admin_service
from app.schemas.admin_schema import AdminDashboardResponse
from app.dependencies import solo_admin
from app.models.usuario import Usuario
from app.models.tecnico import Tecnico
from app.models.solicitud import Solicitud
from app.models.resena import Resena
from app.models.cotizacion import Cotizacion
from app.models.notificacion import Notificacion
from app.models.comuna import Comuna
from app.models.tecnico_servicio import TecnicoServicio
from app.models.tecnico_comuna import TecnicoComuna
from app.models.servicio import Servicio

router = APIRouter(
    prefix="/admin",
    tags=["Admin Dashboard"]
)


class UsuarioGestionUpdate(BaseModel):
    nombre_completo: Optional[str] = None
    correo: Optional[str] = None
    telefono: Optional[str] = None
    estado_usuario: Optional[bool] = None
    comuna_id_comuna: Optional[int] = None
    descripcion_perfil: Optional[str] = None
    experiencia_anios: Optional[int] = None
    nivel_tecnico: Optional[str] = None
    tecnico_verificado: Optional[bool] = None


class EstadoUsuarioUpdate(BaseModel):
    estado_usuario: bool
    motivo: Optional[str] = None


class MensajeAdminCreate(BaseModel):
    titulo: str
    mensaje: str
    tipo: str = "ADMIN"


def enum_value(value):
    return getattr(value, "value", value)


def serialize_usuario_gestion(db: Session, usuario: Usuario):
    tecnico = db.query(Tecnico).filter(Tecnico.usuario_rut == usuario.rut).first()
    comuna = db.query(Comuna).filter(Comuna.id_comuna == usuario.comuna_id_comuna).first()
    total_solicitudes = db.query(Solicitud).filter(Solicitud.usuario_rut == usuario.rut).count()
    solicitudes_tecnico = db.query(Solicitud).filter(Solicitud.tecnico_usuario_rut == usuario.rut).count()
    finalizadas_tecnico = db.query(Solicitud).filter(
        Solicitud.tecnico_usuario_rut == usuario.rut,
        Solicitud.estado_trabajo == "FINALIZADO"
    ).count()
    promedio = db.query(func.avg(Resena.calificacion)).join(
        Solicitud,
        Solicitud.id_solicitud == Resena.solicitud_id_solicitud
    ).filter(
        Solicitud.tecnico_usuario_rut == usuario.rut,
        Resena.resena_activa == "S"
    ).scalar()
    servicios = []
    comunas = []
    if tecnico:
        servicios = db.query(Servicio).join(
            TecnicoServicio,
            Servicio.id_servicio == TecnicoServicio.servicio_id_servicio
        ).filter(TecnicoServicio.tecnico_usuario_rut == usuario.rut).all()
        comunas = db.query(Comuna).join(
            TecnicoComuna,
            Comuna.id_comuna == TecnicoComuna.comuna_id_comuna
        ).filter(TecnicoComuna.tecnico_usuario_rut == usuario.rut).all()

    return {
        "rut": usuario.rut,
        "nombre_completo": usuario.nombre_completo,
        "correo": usuario.correo,
        "telefono": usuario.telefono,
        "tipo_usuario": enum_value(usuario.tipo_usuario),
        "estado_usuario": usuario.estado_usuario,
        "comuna_id_comuna": usuario.comuna_id_comuna,
        "comuna": comuna.nombre_comuna if comuna else None,
        "created_at": usuario.created_at,
        "updated_at": usuario.updated_at,
        "ultima_actividad": usuario.updated_at or usuario.created_at,
        "total_solicitudes_cliente": total_solicitudes,
        "total_solicitudes_tecnico": solicitudes_tecnico,
        "solicitudes_finalizadas_tecnico": finalizadas_tecnico,
        "promedio_calificacion": round(float(promedio), 1) if promedio else 0,
        "tecnico": {
            "descripcion_perfil": tecnico.descripcion_perfil,
            "experiencia_anios": tecnico.experiencia_anios,
            "nivel_tecnico": tecnico.nivel_tecnico,
            "tecnico_verificado": tecnico.tecnico_verificado,
            "servicios": [{"id_servicio": item.id_servicio, "nombre_servicio": item.nombre_servicio} for item in servicios],
            "comunas": [{"id_comuna": item.id_comuna, "nombre_comuna": item.nombre_comuna} for item in comunas],
        } if tecnico else None,
    }


@router.get("/dashboard", response_model=AdminDashboardResponse)
def obtener_dashboard_admin(db: Session = Depends(get_db), current_user: dict = Depends(solo_admin)):
    return admin_service.obtener_dashboard_admin(db)


@router.get("/estadisticas")
def obtener_estadisticas_admin(db: Session = Depends(get_db), current_user: dict = Depends(solo_admin)):
    total_usuarios = db.query(Usuario).count()
    total_tecnicos = db.query(Tecnico).count()
    tecnicos_verificados = db.query(Tecnico).filter(Tecnico.tecnico_verificado == True).count()
    total_solicitudes = db.query(Solicitud).count()
    solicitudes_activas = db.query(Solicitud).filter(Solicitud.solicitud_activa == True).count()
    solicitudes_finalizadas = db.query(Solicitud).filter(Solicitud.estado_trabajo == "FINALIZADO").count()
    solicitudes_canceladas = db.query(Solicitud).filter(Solicitud.estado_trabajo == "CANCELADO").count()
    total_resenas = db.query(Resena).count()
    resenas_reportadas = db.query(Resena).filter(Resena.resena_reportada == "S").count()
    promedio_calificaciones = db.query(func.avg(Resena.calificacion)).filter(Resena.resena_activa == "S").scalar()
    total_cotizaciones = db.query(Cotizacion).count()
    ingresos_estimados = db.query(func.sum(Solicitud.costo_final)).filter(Solicitud.estado_trabajo == "FINALIZADO").scalar()
    usuarios_inactivos = db.query(Usuario).filter(Usuario.estado_usuario == False).count()

    return {
        "usuarios": {"total": total_usuarios, "inactivos": usuarios_inactivos},
        "tecnicos": {"total": total_tecnicos, "verificados": tecnicos_verificados, "pendientes": total_tecnicos - tecnicos_verificados},
        "solicitudes": {"total": total_solicitudes, "activas": solicitudes_activas, "finalizadas": solicitudes_finalizadas, "canceladas": solicitudes_canceladas},
        "resenas": {"total": total_resenas, "reportadas": resenas_reportadas, "promedio_calificaciones": round(float(promedio_calificaciones), 1) if promedio_calificaciones else 0},
        "cotizaciones": {"total": total_cotizaciones},
        "ingresos": {"total_finalizado": float(ingresos_estimados) if ingresos_estimados else 0}
    }


@router.get("/usuarios-gestion")
def listar_usuarios_gestion(db: Session = Depends(get_db), current_user: dict = Depends(solo_admin)):
    usuarios = db.query(Usuario).order_by(Usuario.tipo_usuario, Usuario.nombre_completo).all()
    return [serialize_usuario_gestion(db, usuario) for usuario in usuarios]


@router.put("/usuarios/{rut}")
def actualizar_usuario_gestion(rut: str, data: UsuarioGestionUpdate, db: Session = Depends(get_db), current_user: dict = Depends(solo_admin)):
    usuario = db.query(Usuario).filter(Usuario.rut == rut).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    for campo in ["nombre_completo", "correo", "telefono", "estado_usuario", "comuna_id_comuna"]:
        valor = getattr(data, campo)
        if valor is not None:
            setattr(usuario, campo, valor)

    tecnico = db.query(Tecnico).filter(Tecnico.usuario_rut == rut).first()
    if tecnico:
        for campo in ["descripcion_perfil", "experiencia_anios", "nivel_tecnico", "tecnico_verificado"]:
            valor = getattr(data, campo)
            if valor is not None:
                setattr(tecnico, campo, valor)

    usuario.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(usuario)
    return serialize_usuario_gestion(db, usuario)


@router.put("/usuarios/{rut}/estado")
def cambiar_estado_usuario(rut: str, data: EstadoUsuarioUpdate, db: Session = Depends(get_db), current_user: dict = Depends(solo_admin)):
    usuario = db.query(Usuario).filter(Usuario.rut == rut).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    usuario.estado_usuario = data.estado_usuario
    usuario.updated_at = datetime.utcnow()
    accion = "reactivada" if data.estado_usuario else "marcada como inactiva"
    mensaje = data.motivo or f"Tu cuenta fue {accion} por administración FixYa."
    db.add(Notificacion(
        usuario_rut=rut,
        titulo="Actualización de estado de cuenta",
        mensaje=mensaje,
        tipo="ADMIN"
    ))
    db.commit()
    db.refresh(usuario)
    return serialize_usuario_gestion(db, usuario)


@router.post("/usuarios/{rut}/notificar")
def enviar_mensaje_usuario(rut: str, data: MensajeAdminCreate, db: Session = Depends(get_db), current_user: dict = Depends(solo_admin)):
    usuario = db.query(Usuario).filter(Usuario.rut == rut).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    notificacion = Notificacion(
        usuario_rut=rut,
        titulo=data.titulo,
        mensaje=data.mensaje,
        tipo=data.tipo
    )
    db.add(notificacion)
    db.commit()
    db.refresh(notificacion)
    return {"mensaje": "Notificación enviada", "id_notificacion": notificacion.id_notificacion}


@router.put("/tecnicos/{rut}/verificar")
def verificar_tecnico(rut: str, db: Session = Depends(get_db), current_user: dict = Depends(solo_admin)):
    tecnico = db.query(Tecnico).filter(Tecnico.usuario_rut == rut).first()
    if not tecnico:
        raise HTTPException(status_code=404, detail="Técnico no encontrado")

    tecnico.tecnico_verificado = True
    db.add(Notificacion(
        usuario_rut=rut,
        titulo="Perfil técnico verificado",
        mensaje="Tu perfil técnico fue verificado por FixYa. Ya puedes aparecer como Fixer verificado en el marketplace.",
        tipo="VERIFICACION"
    ))
    db.commit()
    db.refresh(tecnico)

    return {"mensaje": "Técnico verificado correctamente", "usuario_rut": tecnico.usuario_rut, "tecnico_verificado": tecnico.tecnico_verificado}