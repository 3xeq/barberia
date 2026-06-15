// =============================================
// BARBERÍA URBANA - Script de Reserva
// - Horario: 8:00 AM a 8:00 PM (formato 12 horas)
// - Se pide Nombre + Apellido + Correo
// - Solo se envía correo al dueño (ezelabstide@gmail.com) vía FormSubmit
// - No se envía nada al cliente
// =============================================

let bookedSlots = JSON.parse(localStorage.getItem('bookedSlots')) || {};
let currentBooking = null;

// Horario unificado: 8:00 AM - 8:00 PM (almacenamos en 24h internamente)
const ALL_DAY_HOURS_24 = [];
for (let h = 8; h <= 20; h++) {
    const time = h.toString().padStart(2, '0') + ':00';
    ALL_DAY_HOURS_24.push(time);
}

// Convierte hora 24h a formato 12h con AM/PM
function to12HourFormat(time24) {
    let [hours, minutes] = time24.split(':').map(Number);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('date');

    const today = new Date();
    const minDate = today.toISOString().split('T')[0];
    dateInput.min = minDate;
    dateInput.value = minDate;

    loadAvailableTimes();
    dateInput.addEventListener('change', loadAvailableTimes);

    const form = document.getElementById('booking-form');
    form.addEventListener('submit', handleBookingSubmit);

    renderBookingsList();
});

// Verifica si una fecha está completamente reservada
function isDateFullyBooked(dateKey) {
    return ALL_DAY_HOURS_24.every(time => {
        const slotKey = `${dateKey}_${time}`;
        return bookedSlots[slotKey] !== undefined;
    });
}

// Cargar horarios (mostrando en formato 12 horas)
function loadAvailableTimes() {
    const dateValue = document.getElementById('date').value;
    const timeInfo = document.getElementById('time-info');
    const timeContainer = document.getElementById('time-slots-container');
    const hiddenTimeInput = document.getElementById('time');

    if (!timeContainer) return;

    timeContainer.innerHTML = '';
    timeInfo.textContent = '';

    if (selectedTimeBtn) {
        selectedTimeBtn.classList.remove('selected');
        selectedTimeBtn = null;
    }
    if (hiddenTimeInput) hiddenTimeInput.value = '';

    if (!dateValue) {
        timeContainer.innerHTML = `
            <div class="col-span-full flex items-center justify-center text-center py-3">
                <p class="text-[#C19A6B] text-sm">Primero selecciona una fecha</p>
            </div>
        `;
        return;
    }

    if (isDateFullyBooked(dateValue)) {
        timeContainer.innerHTML = `
            <div class="col-span-full flex flex-col items-center justify-center text-center py-4 px-2">
                <div class="text-red-400 text-sm font-medium">❌ Esta fecha está completamente reservada</div>
                <div class="text-[#C19A6B] text-xs mt-1">Por favor elige otra fecha</div>
            </div>
        `;
        timeInfo.innerHTML = `<span class="text-red-400 font-medium">No hay horarios disponibles</span>`;
        return;
    }

    const date = new Date(dateValue);
    const dateKey = dateValue;
    let hasAvailable = false;

    // Crear botones en formato 12 horas
    ALL_DAY_HOURS_24.forEach(time24 => {
        const slotKey = `${dateKey}_${time24}`;
        const isBooked = bookedSlots[slotKey] !== undefined;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = to12HourFormat(time24);   // Ej: 8:00 AM, 8:00 PM
        btn.dataset.time = time24;                  // Guardamos 24h internamente

        if (isBooked) {
            btn.className = `time-slot-btn booked`;
        } else {
            btn.className = `time-slot-btn`;
            btn.addEventListener('click', () => selectTimeSlot(btn, time24, dateKey));
            hasAvailable = true;
        }

        timeContainer.appendChild(btn);
    });

    const dayName = date.toLocaleDateString('es-ES', { weekday: 'long' });
    timeInfo.innerHTML = `<strong>${dayName.charAt(0).toUpperCase() + dayName.slice(1)}</strong> — Horario: 8:00 AM a 8:00 PM`;

    if (!hasAvailable) {
        timeInfo.innerHTML = `<span class="text-red-400">No quedan horarios disponibles para este día</span>`;
    }
}

// Seleccionar hora
let selectedTimeBtn = null;

function selectTimeSlot(btn, time24, dateKey) {
    if (selectedTimeBtn) {
        selectedTimeBtn.classList.remove('selected');
    }
    btn.classList.add('selected');
    selectedTimeBtn = btn;

    document.getElementById('time').value = time24;
    document.getElementById('time').dataset.dateKey = dateKey;
}

// Enviar correo SOLO al dueño usando FormSubmit (envío real)
function sendOwnerEmailViaFormSubmit(booking) {
    const { date, time, email, nombre, apellido, displayTime } = booking;
    const dateObj = new Date(date);
    const dateFormatted = dateObj.toLocaleDateString('es-ES', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });

    const fullName = `${nombre} ${apellido}`;

    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('apellido', apellido);
    formData.append('cliente', fullName);
    formData.append('email_cliente', email);
    formData.append('fecha', date);
    formData.append('fecha_formateada', dateFormatted);
    formData.append('hora', displayTime);        // Formato 12h (ej: 3:00 PM)
    formData.append('hora_24', time);            // Formato 24h por si se necesita
    formData.append('_subject', '🪒 Nueva Reserva - Barbería Urbana');
    formData.append('_captcha', 'false');
    formData.append('_template', 'table');

    fetch('https://formsubmit.co/ajax/ezelabstide@gmail.com', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        console.log('%c[FormSubmit] Correo enviado correctamente al dueño', 'color:#4ade80');
    })
    .catch(error => {
        console.error('Error con FormSubmit, usando fallback mailto:', error);
        const subject = encodeURIComponent('Nueva Reserva - Barbería Urbana');
        const body = encodeURIComponent(
            `¡Hola!\n\nNueva cita reservada:\n\n` +
            `Cliente: ${fullName}\n` +
            `Correo: ${email}\n` +
            `📅 Fecha: ${dateFormatted}\n` +
            `🕒 Hora: ${displayTime}\n\n` +
            `Barbería Urbana • Megamall\n` +
            `Junto al Cinema Royale`
        );
        window.open(`mailto:ezelabstide@gmail.com?subject=${subject}&body=${body}`, '_blank');
    });
}

// Manejar envío del formulario
function handleBookingSubmit(e) {
    e.preventDefault();

    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;           // 24h interno
    const email = document.getElementById('email').value.trim();
    const nombre = document.getElementById('nombre').value.trim();
    const apellido = document.getElementById('apellido').value.trim();

    if (!date || !time || !email || !nombre || !apellido) {
        alert('Por favor completa nombre, apellido, correo y hora.');
        return;
    }

    const slotKey = `${date}_${time}`;

    if (bookedSlots[slotKey]) {
        alert('¡Lo sentimos! Esta hora ya fue reservada por otra persona. Por favor elige otra.');
        loadAvailableTimes();
        return;
    }

    const booking = {
        date: date,
        time: time,                          // 24h
        displayTime: to12HourFormat(time),   // 12h AM/PM
        email: email,
        nombre: nombre,
        apellido: apellido,
        timestamp: new Date().toISOString(),
        id: Date.now()
    };

    bookedSlots[slotKey] = booking;
    localStorage.setItem('bookedSlots', JSON.stringify(bookedSlots));

    currentBooking = booking;

    loadAvailableTimes();
    renderBookingsList();

    // Solo enviamos correo al dueño
    sendOwnerEmailViaFormSubmit(booking);

    showSuccessModal(booking);
}

// Mostrar modal de confirmación
function showSuccessModal(booking) {
    const modal = document.getElementById('success-modal');
    const detailsContainer = document.getElementById('modal-details');

    const dateObj = new Date(booking.date);
    const dateFormatted = dateObj.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const fullName = `${booking.nombre} ${booking.apellido}`;

    detailsContainer.innerHTML = `
        <div class="flex justify-between py-1 border-b border-[#E8D5B7]">
            <span class="text-[#5C4033]">Cliente</span>
            <span class="font-semibold text-[#2C211F]">${fullName}</span>
        </div>
        <div class="flex justify-between py-1 border-b border-[#E8D5B7]">
            <span class="text-[#5C4033]">Fecha</span>
            <span class="font-semibold text-[#2C211F]">${dateFormatted}</span>
        </div>
        <div class="flex justify-between py-1 border-b border-[#E8D5B7]">
            <span class="text-[#5C4033]">Hora</span>
            <span class="font-semibold text-[#2C211F]">${booking.displayTime}</span>
        </div>
        <div class="flex justify-between py-1">
            <span class="text-[#5C4033]">Correo</span>
            <span class="font-semibold text-[#2C211F]">${booking.email}</span>
        </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// Cerrar modal
function closeModal() {
    const modal = document.getElementById('success-modal');
    modal.classList.remove('flex');
    modal.classList.add('hidden');

    document.getElementById('booking-form').reset();
    document.getElementById('time').value = '';
    if (selectedTimeBtn) {
        selectedTimeBtn.classList.remove('selected');
        selectedTimeBtn = null;
    }
    loadAvailableTimes();
}

// Lista de reservas (demo)
function renderBookingsList() {
    const container = document.getElementById('bookings-container');
    const wrapper = document.getElementById('bookings-list');

    if (!container || !wrapper) return;

    container.innerHTML = '';

    const bookings = Object.values(bookedSlots);

    if (bookings.length === 0) {
        wrapper.classList.add('hidden');
        return;
    }

    wrapper.classList.remove('hidden');

    bookings.sort((a, b) => new Date(a.date) - new Date(b.date));

    bookings.forEach(booking => {
        const dateObj = new Date(booking.date);
        const dateStr = dateObj.toLocaleDateString('es-ES', { 
            month: 'short', day: 'numeric' 
        });

        const div = document.createElement('div');
        div.className = 'booking-item flex items-center justify-between px-4 py-3 rounded-2xl text-sm';
        div.innerHTML = `
            <div class="flex items-center gap-x-3">
                <div class="text-center leading-none">
                    <div class="text-lg font-semibold text-[#C19A6B]">${dateStr}</div>
                    <div class="text-[10px] text-[#5C4033] -mt-0.5">${dateObj.toLocaleDateString('es-ES', {weekday: 'short'})}</div>
                </div>
                <div>
                    <span class="font-bold text-white">${booking.displayTime || booking.time}</span>
                    <span class="block text-xs text-[#C19A6B]">${booking.nombre} ${booking.apellido}</span>
                </div>
            </div>
            <button onclick="cancelBooking('${booking.date}_${booking.time}', this)" 
                    class="text-xs px-3 py-1 bg-[#5C4033] hover:bg-red-900 text-[#F5EDE0] rounded-full transition-colors">
                Cancelar
            </button>
        `;
        container.appendChild(div);
    });
}

// Cancelar reserva
function cancelBooking(slotKey, element) {
    if (!confirm('¿Cancelar esta reserva?')) return;

    delete bookedSlots[slotKey];
    localStorage.setItem('bookedSlots', JSON.stringify(bookedSlots));

    loadAvailableTimes();
    renderBookingsList();

    if (element && element.parentElement) {
        element.parentElement.remove();
    }
}

// Resetear todas las reservas
function resetAllBookings() {
    if (!confirm('¿Eliminar TODAS las reservas guardadas en este navegador?')) return;

    bookedSlots = {};
    localStorage.removeItem('bookedSlots');
    loadAvailableTimes();
    renderBookingsList();
}

// Mensaje si no hay video
window.addEventListener('load', () => {
    const video = document.getElementById('hero-video');
    if (video) {
        video.addEventListener('error', () => {
            console.log('%c[Barbería] No se encontró videofondo.mp4. Colócalo en la carpeta raíz.', 'color:#8B5E3C');
        });
    }
});

window.resetBarberiaBookings = resetAllBookings;
console.log('%c[Barbería Urbana] Script cargado. Formato 12h + Nombre + Apellido + Solo correo al dueño.', 'color:#C19A6B');