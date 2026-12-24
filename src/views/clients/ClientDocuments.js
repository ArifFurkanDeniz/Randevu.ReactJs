import React, { useRef, useState, useEffect } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardText,
  CCol,
  CFormGroup,
  CModal,
  CModalBody,
  CModalHeader,
} from '@coreui/react'

import DocumentService from '../../services/document.service'
import pdfIconImage from '../../assets/icons/pdf.png'
import fileIconImage from '../../assets/icons/file.png'

const isImage = (name) => /\.(jpe?g|png|jfif|gif|webp)$/i.test(name);
const isPdf = (name) => /\.pdf$/i.test(name);

const errorText = (error) =>
  (error.response && error.response.data && error.response.data.message) || error.message || error.toString();

// Danışanın belgeleri: klasör yok, dosyalar doğrudan danışana yüklenir.
const ClientDocuments = (data) => {
  const clientId = data.id;
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [downloadAllLink, setDownloadAllLink] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewType, setPreviewType] = useState(0);

  const load = () => {
    DocumentService.getFiles(clientId).then(
      (result) => setFiles(result.data || []),
      (error) => setMessage(errorText(error))
    );
    DocumentService.downloadAll(clientId).then(
      (result) => setDownloadAllLink(result.data.data),
      () => setDownloadAllLink(null)
    );
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  const onDelete = (publicId) => {
    if (!window.confirm('Dosya silinsin mi?')) return;
    DocumentService.deleteDocument(publicId).then(() => load(), (error) => setMessage(errorText(error)));
  }

  const onUpload = async () => {
    if (!selectedFiles.length) return;
    setUploading(true);
    setMessage('');
    const errors = [];
    for (const file of selectedFiles) {
      const formData = new FormData();
      formData.append('File', file);
      formData.append('ClientId', clientId);
      try {
        const result = await DocumentService.upload(formData);
        if (result.data && result.data.status === false) errors.push(file.name + ': ' + result.data.message);
      } catch (error) {
        errors.push(file.name + ': ' + errorText(error));
      }
    }
    setUploading(false);
    setSelectedFiles([]);
    if (inputRef.current) inputRef.current.value = null;
    setMessage(errors.join(' | '));
    load();
  }

  return (
    <div>
      <CCardBody>
        <CFormGroup row>
          <CCol xs="12" md="8">
            <input ref={inputRef} type="file" name="file" multiple onChange={(e) => setSelectedFiles(Array.from(e.target.files))} />
            <CButton size="sm" color="primary" disabled={uploading || !selectedFiles.length} onClick={onUpload}>
              {uploading ? 'Yükleniyor...' : 'Yükle'}
            </CButton>
          </CCol>
          <CCol xs="12" md="4" className="text-right">
            {downloadAllLink && <a href={downloadAllLink}>Tümünü İndir</a>}
          </CCol>
        </CFormGroup>
        {message && <div className="text-danger mb-2">{message}</div>}

        <h2>Dosyalar</h2>
        {files.length === 0 && <div>Bu danışana ait dosya yok.</div>}
        <CFormGroup row>
          {files.map((file) => (
            <CCard key={file.publicId} style={{ width: '10rem', margin: 5 }}>
              {isImage(file.fileName)
                ? <img alt={file.fileName} onClick={() => { setPreviewType(0); setPreviewUrl(file.url); }} style={{ cursor: 'pointer' }} width="100%" src={file.url} />
                : <img alt={file.fileName} onClick={() => { if (isPdf(file.fileName)) { setPreviewType(1); setPreviewUrl(file.url); } }} style={{ cursor: 'pointer' }} width="100%" src={isPdf(file.fileName) ? pdfIconImage : fileIconImage} />}
              <CCardBody>
                <CCardText style={{ wordBreak: 'break-all' }}>
                  <a href={file.url} target="_blank" rel="noopener noreferrer">{file.fileName}</a>
                </CCardText>
                <CButton size="sm" color="danger" onClick={() => onDelete(file.publicId)}>Sil</CButton>
              </CCardBody>
            </CCard>
          ))}
        </CFormGroup>
      </CCardBody>

      <CModal show={previewUrl != null} onClose={() => setPreviewUrl(null)} size="xl">
        <CModalHeader closeButton />
        <CModalBody>
          {previewType === 0 && <img alt="" style={{ width: '100%' }} src={previewUrl} />}
          {previewType === 1 && <iframe title="pdf" src={previewUrl} width="100%" height="1000px" />}
        </CModalBody>
      </CModal>
    </div>
  )
}

export default ClientDocuments
