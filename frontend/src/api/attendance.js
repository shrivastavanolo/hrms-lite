import client from './client'

export const getAttendance = (params) => client.get('/attendance', { params }).then((r) => r.data)
export const markAttendance = (data) => client.post('/attendance', data).then((r) => r.data)
export const updateAttendance = (id, data) => client.put(`/attendance/${id}`, data).then((r) => r.data)
export const deleteAttendance = (id) => client.delete(`/attendance/${id}`)
