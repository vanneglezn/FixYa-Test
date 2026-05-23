import { CheckCircle2, ExternalLink, FileCheck2, FileText, ShieldCheck, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingState } from '../../components/common/LoadingState';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { documentService } from '../../services/documentService';
import { technicianService } from '../../services/technicianService';

const API_URL = 'http://localhost:8000';
const requiredTypes = ['CERTIFICADO_TECNICO', 'ANTECEDENTES', 'IDENTIDAD'];
const labels = { CERTIFICADO_TECNICO: 'Certificado técnico', ANTECEDENTES: 'Antecedentes', IDENTIDAD: 'Identidad' };

function fileUrl(url = '') {
  if (!url) return '#';
  return url.startsWith('http') ? url : `${API_URL}${url}`;
}

function reviewDate(value) {
  if (!value) return null;
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium' }).format(new Date(value));
}

function groupByTechnician(technicians = [], documents = []) {
  return technicians.map((technician) => {
    const rut = technician.rut || technician.usuario_rut;
    const docs = documents.filter((document) => document.tecnico_usuario_rut === rut);
    const approvedTypes = new Set(docs.filter((document) => document.documento_aprobado).map((document) => document.tipo_documento));
    const missing = requiredTypes.filter((type) => !approvedTypes.has(type));
    return { ...technician, rut, documents: docs, approvedTypes, missing, ready: docs.length > 0 && missing.length === 0 };
  });
}

export function VerifyTechnicians() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [busyId, setBusyId] = useState(null);
  const { data: technicians = [], setData: setTechnicians, loading: loadingTechnicians, execute: reloadTechnicians } = useApi(() => technicianService.list(), []);
  const { data: documents = [], setData: setDocuments, loading: loadingDocuments, execute: reloadDocuments } = useApi(() => documentService.list(), []);
  const loading = loadingTechnicians || loadingDocuments;

  const rows = useMemo(() => groupByTechnician(technicians || [], documents || []), [technicians, documents]);
  const pendingRows = rows.filter((item) => !item.tecnico_verificado || item.documents.some((document) => !document.documento_aprobado));
  const approvedDocs = (documents || []).filter((document) => document.documento_aprobado).length;
  const pendingDocs = (documents || []).filter((document) => !document.documento_aprobado).length;
  const verifiedCount = rows.filter((item) => item.tecnico_verificado).length;

  async function approveDocument(document) {
    setBusyId(`approve-${document.id_documento}`);
    try {
      const updated = await documentService.approve(document.id_documento, user.rut);
      setDocuments((current) => (current || []).map((item) => item.id_documento === updated.id_documento ? updated : item));
      showToast(`Documento aprobado por admin ${updated.usuario_rut}`);
      await reloadTechnicians();
    } catch {
      showToast('No se pudo aprobar el documento', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function rejectDocument(document) {
    setBusyId(`reject-${document.id_documento}`);
    try {
      const updated = await documentService.reject(document.id_documento, user.rut);
      setDocuments((current) => (current || []).map((item) => item.id_documento === updated.id_documento ? updated : item));
      showToast(`Documento rechazado por admin ${updated.usuario_rut}`);
      await reloadTechnicians();
    } catch {
      showToast('No se pudo rechazar el documento', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function verifyTechnician(rut) {
    setBusyId(`verify-${rut}`);
    try {
      await adminService.verifyTechnician(rut);
      setTechnicians((current) => (current || []).map((item) => (item.rut || item.usuario_rut) === rut ? { ...item, tecnico_verificado: true, verificado: true } : item));
      showToast('Técnico verificado y notificado');
      await Promise.all([reloadTechnicians(), reloadDocuments()]);
    } catch {
      showToast('No se pudo verificar el técnico', 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <DashboardHeader title="Verificación de técnicos" description="Revisa certificados, antecedentes e identidad antes de habilitar un Fixer. Cada decisión queda auditada con el RUT del admin." />
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <StatCard title="Técnicos" value={rows.length} icon={ShieldCheck} />
        <StatCard title="Verificados" value={verifiedCount} icon={CheckCircle2} tone="green" />
        <StatCard title="Docs aprobados" value={approvedDocs} icon={FileCheck2} tone="blue" />
        <StatCard title="Docs pendientes" value={pendingDocs} icon={FileText} tone="yellow" />
      </div>

      {loading ? <LoadingState /> : pendingRows.length ? (
        <div className="grid gap-4">
          {pendingRows.map((technician) => (
            <Card key={technician.rut} className="p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-black text-ink">{technician.nombre_completo || technician.rut}</h2><Badge tone={technician.tecnico_verificado ? 'green' : 'yellow'}>{technician.tecnico_verificado ? 'Verificado' : 'Pendiente'}</Badge><Badge tone="gray">{technician.nivel_tecnico}</Badge></div>
                  <p className="mt-1 text-sm text-slate-500">RUT {technician.rut} · {technician.especialidad || 'Sin servicio principal'} · {technician.experiencia_anios} años de experiencia</p>
                  <p className="mt-3 max-w-3xl text-sm text-slate-600">{technician.descripcion_perfil || technician.descripcion}</p>
                </div>
                <Button icon={ShieldCheck} disabled={!technician.ready || technician.tecnico_verificado} loading={busyId === `verify-${technician.rut}`} onClick={() => verifyTechnician(technician.rut)}>{technician.tecnico_verificado ? 'Ya verificado' : 'Verificar técnico'}</Button>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {requiredTypes.map((type) => {
                  const document = technician.documents.find((item) => item.tipo_documento === type);
                  return (
                    <div key={type} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-black text-ink">{labels[type]}</p>
                          <p className="mt-1 text-xs text-slate-500">{document?.nombre_archivo || 'Documento no subido'}</p>
                          {document?.usuario_rut ? <p className="mt-2 text-xs font-bold text-slate-500">Revisado por admin: {document.usuario_rut}</p> : null}
                          {document?.fecha_aprobacion ? <p className="mt-1 text-xs text-slate-400">Fecha revisión: {reviewDate(document.fecha_aprobacion)}</p> : null}
                        </div>
                        <Badge tone={document?.documento_aprobado ? 'green' : document?.usuario_rut ? 'red' : document ? 'yellow' : 'red'}>{document?.documento_aprobado ? 'Aprobado' : document?.usuario_rut ? 'Rechazado' : document ? 'Pendiente' : 'Falta'}</Badge>
                      </div>
                      {document ? <div className="mt-4 flex flex-wrap gap-2"><a href={fileUrl(document.archivo_url)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-bold text-brand-700 ring-1 ring-brand-100 hover:bg-brand-50"><ExternalLink className="h-4 w-4" />Abrir</a><Button variant="secondary" icon={CheckCircle2} loading={busyId === `approve-${document.id_documento}`} onClick={() => approveDocument(document)}>Aprobar</Button><Button variant="danger" icon={XCircle} loading={busyId === `reject-${document.id_documento}`} onClick={() => rejectDocument(document)}>Rechazar</Button></div> : null}
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      ) : <EmptyState title="Sin verificaciones pendientes" message="Todos los técnicos con documentos cargados están revisados." />}
    </>
  );
}